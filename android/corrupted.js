(() => {
  const reason = document.querySelector("#corruptedReason");
  const countdown = document.querySelector("#recoveryCountdown");
  let missingFile = "";
  try {
    missingFile = localStorage.getItem("slWebAndroidMissingSystemFile") || "";
  } catch (error) {
    console.warn("The simulated failure details could not be read.", error);
  }
  if (missingFile) reason.textContent = `The simulated system file ${missingFile} was removed.`;

  let remaining = 3;
  const timer = window.setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      window.clearInterval(timer);
      window.location.replace("recovery.html?repair=1");
      return;
    }
    countdown.textContent = `Opening Recovery in ${remaining}…`;
  }, 1000);
})();
