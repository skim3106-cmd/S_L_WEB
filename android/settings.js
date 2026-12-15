(() => {
  const api = window.AndroidWebSettings;
  if (!api) {
    throw new Error("Android settings are unavailable because device-ui.js did not load.");
  }

  const fields = {
    theme: document.querySelector("#themeSetting"),
    accent: document.querySelector("#accentSetting"),
    wallpaper: document.querySelector("#wallpaperSetting"),
    screensaverMinutes: document.querySelector("#screensaverSetting")
  };
  const message = document.querySelector("#settingsMessage");
  const updateButton = document.querySelector("#checkForUpdates");
  const updateMessage = document.querySelector("#updateMessage");
  const pinApi = window.AndroidWebPinLock;
  const pinForm = document.querySelector("#lockPinForm");
  const pinInput = document.querySelector("#lockPinSetting");
  const pinMessage = document.querySelector("#pinMessage");
  const savePinButton = document.querySelector("#saveLockPin");
  const removePinButton = document.querySelector("#removeLockPin");

  function showSettings(settings) {
    fields.theme.value = settings.theme;
    fields.accent.value = settings.accent;
    fields.wallpaper.value = settings.wallpaper;
    fields.screensaverMinutes.value = String(settings.screensaverMinutes);
  }

  showSettings(api.get());
  for (const [key, field] of Object.entries(fields)) {
    field.addEventListener("change", () => {
      const value = key === "screensaverMinutes" ? Number(field.value) : field.value;
      try {
        showSettings(api.save({ [key]: value }));
        message.textContent = "Your preferences have been saved.";
      } catch {
        message.textContent = "Preferences apply for this visit but could not be saved in this browser.";
      }
    });
  }

  document.querySelector("#resetSettings").addEventListener("click", () => {
    try {
      showSettings(api.save(api.defaults));
      message.textContent = "Display settings restored to their defaults.";
    } catch {
      message.textContent = "Defaults apply for this visit but could not be saved in this browser.";
    }
  });

  try {
    pinMessage.textContent = pinApi.isSet()
      ? "A lock-screen PIN is set in this browser."
      : "No lock-screen PIN is set.";
  } catch (error) {
    pinMessage.textContent = `PIN status is unavailable: ${error.message}`;
  }

  pinForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    pinMessage.textContent = "";
    savePinButton.disabled = true;
    try {
      await pinApi.set(pinInput.value);
      pinInput.value = "";
      pinMessage.textContent = "Lock-screen PIN saved in this browser.";
    } catch (error) {
      pinMessage.textContent = `PIN could not be saved: ${error.message}`;
    } finally {
      savePinButton.disabled = false;
    }
  });

  removePinButton.addEventListener("click", () => {
    try {
      pinApi.remove();
      pinInput.value = "";
      pinMessage.textContent = "Lock-screen PIN removed.";
    } catch (error) {
      pinMessage.textContent = `PIN could not be removed: ${error.message}`;
    }
  });

  updateButton.addEventListener("click", async () => {
    updateButton.disabled = true;
    updateMessage.textContent = "Checking for the latest release…";

    try {
      if (!navigator.onLine) {
        throw new Error("Connect to the internet to check for updates.");
      }

      if ("serviceWorker" in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          await registration.update();
          const worker = registration.installing || registration.waiting;
          if (worker) {
            await new Promise((resolve, reject) => {
              const handleStateChange = () => {
                if (worker.state === "activated") {
                  worker.removeEventListener("statechange", handleStateChange);
                  resolve();
                } else if (worker.state === "redundant") {
                  worker.removeEventListener("statechange", handleStateChange);
                  reject(new Error("The website update could not be installed."));
                }
              };
              worker.addEventListener("statechange", handleStateChange);
              handleStateChange();
            });
          }
        }
      }

      const updatesUrl = new URL("./updates.html", window.location.href);
      updatesUrl.searchParams.set("check", String(Date.now()));
      const response = await fetch(updatesUrl, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`The release check returned HTTP ${response.status}.`);
      }

      const updatesDocument = new DOMParser().parseFromString(await response.text(), "text/html");
      const latestVersion = updatesDocument.querySelector("#updates-list strong")?.textContent.trim();
      if (!latestVersion) {
        throw new Error("The latest release version was not found.");
      }

      updateMessage.textContent = `Latest published version: ${latestVersion}. Loading the latest site…`;
      const refreshUrl = new URL(window.location.href);
      refreshUrl.searchParams.set("refresh", String(Date.now()));
      window.location.replace(refreshUrl);
    } catch (error) {
      updateMessage.textContent = `Update check failed: ${error.message}`;
      updateButton.disabled = false;
    }
  });
})();
