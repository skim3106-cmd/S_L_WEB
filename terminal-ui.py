import subprocess
import sys
import tempfile
import time


def main():
    if len(sys.argv) < 4 or sys.argv[2] != "--":
        print("Usage: terminal-ui.py LABEL -- COMMAND [ARG ...]", file=sys.stderr)
        return 2

    label = sys.argv[1]
    command = sys.argv[3:]
    interactive = sys.stdout.isatty()
    frames = "|/-\\"

    with tempfile.TemporaryFile(mode="w+b") as output:
        try:
            process = subprocess.Popen(command, stdout=output, stderr=subprocess.STDOUT)
        except OSError as error:
            print(f"[failed] {label}: {error}", file=sys.stderr)
            return 127

        if not interactive:
            print(f"{label}...", flush=True)

        try:
            frame = 0
            while process.poll() is None:
                if interactive:
                    sys.stdout.write(f"\r{label} {frames[frame % len(frames)]}")
                    sys.stdout.flush()
                    frame += 1
                time.sleep(0.1)
        except KeyboardInterrupt:
            process.terminate()
            process.wait()
            if interactive:
                sys.stdout.write("\r")
            print(f"[cancelled] {label}")
            return 130

        return_code = process.wait()
        if interactive:
            sys.stdout.write(f"\r[{'done' if return_code == 0 else 'failed'}] {label}\n")
        elif return_code == 0:
            print(f"[done] {label}")
        else:
            print(f"[failed] {label}", file=sys.stderr)

        if return_code != 0:
            output.seek(0)
            sys.stderr.write(output.read().decode("utf-8", errors="replace"))
            return return_code

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
