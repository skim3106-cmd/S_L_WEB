(() => {
  const time = document.querySelector("#saverTime");
  const date = document.querySelector("#saverDate");
  const surface = document.querySelector("#screensaverSurface");
  const message = document.querySelector("#saverMessage");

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

  function wake() {
    let destination = "index.html";
    try {
      const saved = sessionStorage.getItem("slWebScreensaverReturn");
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
      sessionStorage.removeItem("slWebScreensaverReturn");
    } catch (error) {
      console.warn("The previous app could not be restored after waking.", error);
    }
    location.replace(destination);
  }

  updateClock();
  window.setInterval(updateClock, 1000);
  document.querySelector("#wakeDevice").addEventListener("click", wake);
  surface.addEventListener("click", (event) => {
    if (!event.target.closest("button")) wake();
  });
  document.addEventListener("keydown", wake, { once: true });

  document.querySelector("#fullscreenSaver").addEventListener("click", async (event) => {
    event.stopPropagation();
    if (!document.fullscreenElement) {
      try {
        await surface.requestFullscreen();
      } catch (error) {
        message.textContent = "Full screen is unavailable in this browser.";
        console.warn("Could not enter full screen.", error);
      }
    } else {
      try {
        await document.exitFullscreen();
      } catch (error) {
        message.textContent = "Could not exit full screen.";
        console.warn("Could not exit full screen.", error);
      }
    }
  });
})();
