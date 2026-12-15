(() => {
  const time = document.querySelector("#lockTime");
  const date = document.querySelector("#lockDate");
  const network = document.querySelector("#lockNetwork");
  const pinApi = window.AndroidWebPinLock;
  const unlockForm = document.querySelector("#unlockForm");
  const pinEntry = document.querySelector("#lockPinEntry");
  const pinInput = document.querySelector("#lockPinInput");
  const pinError = document.querySelector("#lockPinError");
  const unlockButton = document.querySelector("#unlockDevice");

  function updateClock() {
    const now = new Date();
    time.dateTime = now.toISOString();
    time.textContent = new Intl.DateTimeFormat(undefined, {
      hour: "numeric",
      minute: "2-digit"
    }).format(now);
    date.textContent = new Intl.DateTimeFormat(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric"
    }).format(now);
  }

  function updateNetwork() {
    network.textContent = navigator.onLine ? "● ONLINE" : "○ OFFLINE";
  }

  function unlock() {
    let destination = "index.html";
    try {
      const saved = sessionStorage.getItem("slWebLockscreenReturn");
      const candidate = saved && new URL(saved, location.href);
      const returnPage = candidate?.pathname.split("/").pop();
      const allowedPages = [
        "",
        "index.html",
        "showcase.html",
        "games.html",
        "tools.html",
        "updates.html",
        "settings.html",
        "recovery.html",
        "embed.html",
        "stats.html"
      ];
      if (
        candidate &&
        candidate.protocol === location.protocol &&
        candidate.origin === location.origin &&
        allowedPages.includes(returnPage)
      ) {
        destination = candidate.href;
      }
      sessionStorage.removeItem("slWebLockscreenReturn");
    } catch (error) {
      console.warn("The previous app could not be restored after unlocking.", error);
    }
    location.replace(destination);
  }

  let pinRequired = false;
  try {
    pinRequired = pinApi.isSet();
    pinEntry.hidden = !pinRequired;
  } catch (error) {
    pinEntry.hidden = false;
    pinError.textContent = `PIN settings are unavailable: ${error.message}`;
    pinInput.disabled = true;
    unlockButton.disabled = true;
  }

  updateClock();
  updateNetwork();
  window.setInterval(updateClock, 1000);
  window.addEventListener("online", updateNetwork);
  window.addEventListener("offline", updateNetwork);
  unlockForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    pinError.textContent = "";
    if (pinRequired) {
      if (!/^[0-9]{4,8}$/.test(pinInput.value)) {
        pinError.textContent = "Enter your 4–8 digit PIN.";
        pinInput.focus();
        return;
      }
      unlockButton.disabled = true;
      try {
        if (!await pinApi.verify(pinInput.value)) {
          pinError.textContent = "That PIN is incorrect. Try again.";
          pinInput.value = "";
          pinInput.focus();
          return;
        }
      } catch (error) {
        pinError.textContent = `The PIN could not be checked: ${error.message}`;
        return;
      } finally {
        unlockButton.disabled = false;
      }
    }
    unlock();
  });
})();
