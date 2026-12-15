#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

fail() {
  printf 'run-windows-vm: %s\n' "$*" >&2
  exit 1
}

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  printf 'Usage: bash run-windows-vm.sh WINDOWS.iso [DISK.qcow2]\n'
  printf 'Boots a local Windows 11 ISO with QEMU, secure UEFI, and a virtual TPM 2.0.\n'
  printf 'Windows files and changes persist in the qcow2 disk; UEFI and TPM state are stored beside it.\n'
  printf 'Requires qemu-system-x86_64, qemu-img, swtpm, OVMF Secure Boot firmware, and a local licensed ISO.\n'
  exit 0
fi

[[ $# -ge 1 && $# -le 2 ]] || fail "Provide a local Windows ISO and optional qcow2 disk path. Use --help for details."
iso_path="$1"
disk_path="${2:-${HOME:?HOME must be set}/VirtualMachines/S_L-Windows.qcow2}"

[[ -f "$iso_path" && -r "$iso_path" ]] || fail "ISO is not a readable local file: $iso_path"
command -v qemu-system-x86_64 >/dev/null 2>&1 || fail "Install QEMU system emulation (qemu-system-x86) on the Linux host."
command -v qemu-img >/dev/null 2>&1 || fail "Install qemu-img (qemu-utils) on the Linux host."
command -v swtpm >/dev/null 2>&1 || fail "Install swtpm to provide the Windows 11 virtual TPM 2.0."
[[ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]] || fail "A graphical Linux session is required; this launcher does not stream the VM into the website."

firmware_code="${OVMF_CODE:-}"
firmware_vars="${OVMF_VARS:-}"
if [[ -n "$firmware_code" || -n "$firmware_vars" ]]; then
  [[ -n "$firmware_code" && -n "$firmware_vars" ]] \
    || fail "Set both OVMF_CODE and OVMF_VARS when overriding UEFI firmware paths."
else
  firmware_pairs=(
    "/usr/share/OVMF/OVMF_CODE_4M.secboot.fd|/usr/share/OVMF/OVMF_VARS_4M.ms.fd"
    "/usr/share/OVMF/OVMF_CODE.secboot.fd|/usr/share/OVMF/OVMF_VARS.ms.fd"
    "/usr/share/edk2/ovmf/OVMF_CODE.secboot.fd|/usr/share/edk2/ovmf/OVMF_VARS.secboot.fd"
    "/usr/share/edk2/x64/OVMF_CODE.secboot.fd|/usr/share/edk2/x64/OVMF_VARS.secboot.fd"
  )
  for firmware_pair in "${firmware_pairs[@]}"; do
    IFS='|' read -r candidate_code candidate_vars <<< "$firmware_pair"
    if [[ -f "$candidate_code" && -f "$candidate_vars" ]]; then
      firmware_code="$candidate_code"
      firmware_vars="$candidate_vars"
      break
    fi
  done
fi
[[ -f "$firmware_code" && -f "$firmware_vars" ]] \
  || fail "Secure-Boot-capable UEFI firmware not found. Install OVMF/edk2-ovmf or set OVMF_CODE and OVMF_VARS."

disk_directory="$(dirname -- "$disk_path")"
mkdir -p -- "$disk_directory" || fail "Could not create disk directory: $disk_directory"
disk_directory="$(cd -- "$disk_directory" && pwd)"
disk_path="$disk_directory/$(basename -- "$disk_path")"
vars_path="${disk_path}.vars.fd"
disk_is_new=0

if [[ -e "$disk_path" ]]; then
  [[ -f "$disk_path" && -w "$disk_path" ]] || fail "VM disk is not a writable regular file: $disk_path"
else
  qemu-img create -f qcow2 "$disk_path" 80G || fail "Could not create VM disk: $disk_path"
  disk_is_new=1
fi

if [[ ! -e "$vars_path" ]]; then
  cp -- "$firmware_vars" "$vars_path" || fail "Could not create per-VM UEFI settings: $vars_path"
fi
[[ -f "$vars_path" && -w "$vars_path" ]] || fail "UEFI settings are not writable: $vars_path"

tpm_state_directory="${disk_path}.tpm"
mkdir -p -- "$tpm_state_directory" || fail "Could not create TPM state directory: $tpm_state_directory"
tpm_socket="/tmp/slweb-tpm-${UID:-0}-$$.sock"
tpm_control_socket="/tmp/slweb-tpm-${UID:-0}-$$-ctrl.sock"
tpm_log="${tpm_state_directory}/swtpm.log"
tpm_pid=""
qemu_pid=""

cleanup_vm() {
  if [[ -n "$tpm_pid" ]] && kill -0 "$tpm_pid" 2>/dev/null; then
    kill -TERM "$tpm_pid" 2>/dev/null || true
    wait "$tpm_pid" 2>/dev/null || true
  fi
  rm -f -- "$tpm_socket" "$tpm_control_socket"
}

handle_interrupt() {
  printf '\nStopping the VM; disk and TPM state will be preserved.\n' >&2
  if [[ -n "$qemu_pid" ]] && kill -0 "$qemu_pid" 2>/dev/null; then
    kill -TERM "$qemu_pid" 2>/dev/null || true
    wait "$qemu_pid" 2>/dev/null || true
  fi
  qemu_pid=""
  exit 130
}

trap cleanup_vm EXIT
trap handle_interrupt INT TERM

[[ ! -e "$tpm_socket" && ! -e "$tpm_control_socket" ]] \
  || fail "A TPM socket for this process already exists; remove only stale socket files before retrying."
swtpm socket \
  --tpm2 \
  --tpmstate "dir=$tpm_state_directory" \
  --server "type=unixio,path=$tpm_socket" \
  --ctrl "type=unixio,path=$tpm_control_socket" \
  --flags startup-clear \
  --log "file=$tpm_log" &
tpm_pid=$!
for ((attempt = 0; attempt < 50; attempt++)); do
  [[ -S "$tpm_socket" ]] && break
  if ! kill -0 "$tpm_pid" 2>/dev/null; then
    wait "$tpm_pid" || true
    tpm_pid=""
    fail "swtpm failed to start; inspect $tpm_log."
  fi
  sleep 0.1
done
[[ -S "$tpm_socket" ]] || fail "swtpm did not create its command socket; inspect $tpm_log."

if [[ -r /dev/kvm && -w /dev/kvm ]]; then
  acceleration=( -accel kvm -cpu host )
else
  printf 'KVM is unavailable; using software emulation, which may be very slow.\n' >&2
  acceleration=( -accel tcg -cpu max )
fi

boot_order=c
if (( disk_is_new )); then
  boot_order=cd
  printf 'New 80G sparse disk created at %s. Complete Windows Setup, then restart to boot from disk.\n' "$disk_path"
else
  printf 'Using existing VM disk at %s.\n' "$disk_path"
fi
printf 'Persistent Windows storage: %s (UEFI settings and TPM state are stored beside it).\n' "$disk_path"
printf 'Starting QEMU. Close its window to stop the VM; the virtual disk will be preserved.\n'

qemu-system-x86_64 \
  -machine q35,smm=on \
  -m 6G \
  -smp 4 \
  "${acceleration[@]}" \
  -drive "if=pflash,format=raw,readonly=on,file=$firmware_code" \
  -drive "if=pflash,format=raw,file=$vars_path" \
  -drive "file=$disk_path,format=qcow2,if=ide" \
  -cdrom "$iso_path" \
  -boot "order=$boot_order,menu=on" \
  -chardev "socket,id=chrtpm,path=$tpm_socket" \
  -tpmdev "emulator,id=tpm0,chardev=chrtpm" \
  -device tpm-tis,tpmdev=tpm0 \
  -usb \
  -device usb-tablet \
  -vga std \
  -nic user,model=e1000 &
qemu_pid=$!
qemu_status=0
if wait "$qemu_pid"; then
  qemu_status=0
else
  qemu_status=$?
fi
qemu_pid=""
exit "$qemu_status"
