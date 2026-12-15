(() => {
  const storageKey = "slWebAndroidSettings";
  const saverReturnKey = "slWebScreensaverReturn";
  const lockReturnKey = "slWebLockscreenReturn";
  const recoveryTapKey = "slWebRecoveryTapCount";
  const recoveryUnlockedKey = "slWebRecoveryAdvancedUnlocked";
  const systemCorruptedKey = "slWebAndroidSystemCorrupted";
  const isRecoveryPage = location.pathname.endsWith("/recovery.html");
  const isCorruptedPage = location.pathname.endsWith("/corrupted.html");

  if (!isRecoveryPage && !isCorruptedPage) {
    try {
      if (localStorage.getItem(systemCorruptedKey) === "true") {
        window.location.replace("corrupted.html");
        return;
      }
    } catch (error) {
      console.warn("Android demo status could not be read.", error);
    }
  }

  const defaults = {
    theme: "system",
    accent: "lavender",
    wallpaper: "aurora",
    screensaverMinutes: 0
  };
  const allowed = {
    theme: ["system", "light", "dark"],
    accent: ["lavender", "ocean", "mint"],
    wallpaper: ["aurora", "sunset", "midnight"],
    screensaverMinutes: [0, 1, 3, 5, 10]
  };

  function normalizeSettings(value) {
    const settings = { ...defaults };
    if (!value || typeof value !== "object") return settings;
    for (const key of Object.keys(allowed)) {
      if (allowed[key].includes(value[key])) settings[key] = value[key];
    }
    return settings;
  }

  function readSettings() {
    try {
      return normalizeSettings(JSON.parse(localStorage.getItem(storageKey) || "null"));
    } catch (error) {
      console.warn("Android settings could not be read from this browser.", error);
      return { ...defaults };
    }
  }

  function applySettings(settings) {
    document.body.dataset.theme = settings.theme;
    document.body.dataset.accent = settings.accent;
    document.body.dataset.wallpaper = settings.wallpaper;
  }

  function saveSettings(changes) {
    const settings = normalizeSettings({ ...readSettings(), ...changes });
    try {
      localStorage.setItem(storageKey, JSON.stringify(settings));
    } catch (error) {
      console.error("Android settings could not be saved in this browser.", error);
      applySettings(settings);
      window.dispatchEvent(new CustomEvent("androidsettingschange", { detail: settings }));
      throw error;
    }
    applySettings(settings);
    window.dispatchEvent(new CustomEvent("androidsettingschange", { detail: settings }));
    return settings;
  }

  applySettings(readSettings());
  window.AndroidWebSettings = {
    defaults: { ...defaults },
    get: readSettings,
    save: saveSettings
  };

  const pageLinks = [
    ["index.html", "Home", "⌂"],
    ["showcase.html", "Showcase", "◉"],
    ["games.html", "Arcade", "▦"],
    ["tools.html", "Tools", "⌘"],
    ["files.html", "Files", "▤"],
    ["updates.html", "Updates", "↻"],
    ["settings.html", "Settings", "⚙"],
    ["lockscreen.html", "Lock", "●"],
    ["recovery.html", "Recovery", "⟳"],
    ["screensaver.html", "Screensaver", "✧"]
  ];

  function addIconLink(link, href, label, icon) {
    link.href = href;
    link.className = "device-app-link";
    if (location.pathname.endsWith(href) || (href === "index.html" && location.pathname.endsWith("/"))) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }
    const iconElement = document.createElement("span");
    iconElement.className = "device-app-icon";
    iconElement.setAttribute("aria-hidden", "true");
    iconElement.textContent = icon;
    const labelElement = document.createElement("span");
    labelElement.className = "device-app-label";
    labelElement.textContent = label;
    link.append(iconElement, labelElement);
  }

  function createStatusBar() {
    const bar = document.createElement("div");
    bar.className = "android-status-bar";
    bar.setAttribute("aria-label", "Device status");
    const time = document.createElement("time");
    time.className = "android-status-time";
    const right = document.createElement("span");
    right.className = "android-status-indicators";
    const network = document.createElement("span");
    network.className = "android-status-network";
    const battery = document.createElement("span");
    battery.className = "android-status-battery";
    right.append(network, battery);
    bar.append(time, right);

    const updateTime = () => {
      time.dateTime = new Date().toISOString();
      time.textContent = new Intl.DateTimeFormat(undefined, {
        hour: "numeric",
        minute: "2-digit"
      }).format(new Date());
    };
    const updateNetwork = () => {
      network.textContent = navigator.onLine ? "● Online" : "○ Offline";
      network.setAttribute("aria-label", navigator.onLine ? "Online" : "Offline");
    };
    updateTime();
    updateNetwork();
    window.setInterval(updateTime, 30000);
    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);

    battery.textContent = "Battery —";
    battery.setAttribute("aria-label", "Battery level unavailable");
    if (typeof navigator.getBattery === "function") {
      navigator.getBattery().then((deviceBattery) => {
        const updateBattery = () => {
          const percent = Math.round(deviceBattery.level * 100);
          battery.textContent = `Battery ${percent}%${deviceBattery.charging ? " +" : ""}`;
          battery.setAttribute(
            "aria-label",
            `Battery ${percent} percent${deviceBattery.charging ? ", charging" : ""}`
          );
        };
        updateBattery();
        deviceBattery.addEventListener("levelchange", updateBattery);
        deviceBattery.addEventListener("chargingchange", updateBattery);
      }).catch((error) => {
        console.info("Battery status is unavailable.", error);
      });
    }
    return bar;
  }

  const immersive = document.body.classList.contains("lock-screen-page") ||
    document.body.classList.contains("screensaver-page");
  if (!immersive) {
    const appBar = document.querySelector(".sidebar");
    if (appBar) {
      const brand = appBar.querySelector(".brand");
      if (brand) brand.textContent = "S_L // Android";
      const nav = appBar.querySelector("nav") || document.createElement("nav");
      nav.setAttribute("aria-label", "Apps");
      nav.replaceChildren();
      for (const [href, label, icon] of pageLinks) {
        const link = document.createElement("a");
        addIconLink(link, href, label, icon);
        nav.append(link);
      }
      if (!nav.parentElement) appBar.append(nav);
      appBar.prepend(createStatusBar());
    } else {
      const content = document.querySelector(".content");
      if (content) content.prepend(createStatusBar());
    }

    const dock = document.createElement("nav");
    dock.className = "android-dock";
    dock.setAttribute("aria-label", "Phone shortcuts");
    for (const [href, label, icon] of [
      ["index.html", "Home", "⌂"],
      ["index.html#apps", "Apps", "▦"],
      ["screensaver.html", "Saver", "✧"],
      ["files.html", "Files", "▤"],
      ["settings.html", "Settings", "⚙"],
      ["lockscreen.html", "Lock", "●"],
      ["recovery.html", "Recovery", "⟳"]
    ]) {
      const link = document.createElement("a");
      addIconLink(link, href, label, icon);
      dock.append(link);
    }
    document.body.append(dock);
  }

  function saveReturnAddress(key) {
    try {
      sessionStorage.setItem(key, location.href);
    } catch (error) {
      console.warn("The current app could not be saved for return navigation.", error);
    }
  }

  if (!immersive) {
    document.addEventListener("click", (event) => {
      const link = event.target.closest("a[href]");
      if (!link) return;
      const target = new URL(link.href, location.href).pathname;
      if (target.endsWith("/recovery.html")) {
        try {
          if (localStorage.getItem(recoveryUnlockedKey) !== "true") {
            const taps = Number(localStorage.getItem(recoveryTapKey)) || 0;
            const nextTap = Math.min(taps + 1, 10);
            localStorage.setItem(recoveryTapKey, String(nextTap));
            if (nextTap === 10) localStorage.setItem(recoveryUnlockedKey, "true");
          }
        } catch (error) {
          console.warn("Recovery tap progress could not be saved in this browser.", error);
        }
      }
      if (target.endsWith("/screensaver.html")) saveReturnAddress(saverReturnKey);
      if (target.endsWith("/lockscreen.html")) saveReturnAddress(lockReturnKey);
    });

    let idleTimer;
    const scheduleScreensaver = () => {
      window.clearTimeout(idleTimer);
      const minutes = readSettings().screensaverMinutes;
      if (minutes > 0) {
        idleTimer = window.setTimeout(() => {
          saveReturnAddress(saverReturnKey);
          location.href = "screensaver.html";
        }, minutes * 60 * 1000);
      }
    };
    for (const eventName of ["pointerdown", "keydown", "touchstart", "scroll"]) {
      document.addEventListener(eventName, scheduleScreensaver, { passive: true });
    }
    window.addEventListener("androidsettingschange", scheduleScreensaver);
    scheduleScreensaver();
  }
})();
