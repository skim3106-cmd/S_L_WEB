(() => {
  const targets = [
    { name: "Android", detail: "S_L Android", icon: "▣", href: "android/boot.html" },
    { name: "Windows 11", detail: "Local QEMU VM", icon: "⊞", href: "windows.html" }
  ];
  const targetList = document.querySelector("#bootTargets");
  const status = document.querySelector("#bootStatus");
  const canvas = document.querySelector("#sandCanvas");
  const context = canvas.getContext("2d");
  const particles = [];

  for (const target of targets) {
    const button = document.createElement("button");
    button.className = "boot-target";
    button.type = "button";
    const icon = document.createElement("span");
    icon.className = "boot-target-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = target.icon;
    const name = document.createElement("strong");
    name.textContent = target.name;
    const detail = document.createElement("small");
    detail.textContent = target.detail;
    button.append(icon, name, detail);
    button.addEventListener("click", () => {
      status.textContent = `Starting ${target.name}…`;
      window.location.href = target.href;
    });
    targetList.append(button);
  }

  function resizeCanvas() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function addSand(x, y) {
    for (let index = 0; index < 36; index += 1) {
      particles.push({
        x: x + (Math.random() - 0.5) * 30,
        y: -Math.random() * Math.max(80, y * 0.35),
        targetY: y,
        speed: 0.5 + Math.random() * 1.5,
        size: 1 + Math.random() * 2
      });
    }
  }

  function animate() {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.y += particle.speed;
      particle.x += Math.sin(particle.y / 18) * 0.12;
      context.fillStyle = "#e5c66f";
      context.fillRect(particle.x, particle.y, particle.size, particle.size);
      if (particle.y >= particle.targetY) {
        particles.splice(index, 1);
      }
    }
    window.requestAnimationFrame(animate);
  }

  document.addEventListener("click", (event) => {
    if (event.target.closest("button, a")) return;
    addSand(event.clientX, event.clientY);
  });
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();
  animate();
})();
