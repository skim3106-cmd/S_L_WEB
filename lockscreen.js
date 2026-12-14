(() => {
  const time = document.querySelector("#lockTime");
  const date = document.querySelector("#lockDate");
  const network = document.querySelector("#lockNetwork");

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

  updateClock();
  updateNetwork();
  window.setInterval(updateClock, 1000);
  window.addEventListener("online", updateNetwork);
  window.addEventListener("offline", updateNetwork);
  document.querySelector("#unlockDevice").addEventListener("click", unlock);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") unlock();
  });
})();
