(() => {
  const progress = document.querySelector(".android-boot-progress");
  const bar = document.querySelector("#bootProgress");
  const log = document.querySelector("#bootLog");
  const status = document.querySelector("#bootStatus");
  const bootSteps = [
    ["POST simulation complete.", 25],
    ["Checking virtual system files...", 52],
    ["Starting Android-style home...", 78],
    ["Ready.", 100]
  ];
  let step = 0;

  function advance() {
    const [message, value] = bootSteps[step];
    log.textContent += `\n${message}`;
    bar.style.width = `${value}%`;
    progress.setAttribute("aria-valuenow", String(value));
    status.textContent = message;
    step += 1;

    if (step < bootSteps.length) {
      window.setTimeout(advance, 550);
    } else {
      window.setTimeout(() => {
        window.location.replace("index.html");
      }, 450);
    }
  }

  window.setTimeout(advance, 400);
})();
