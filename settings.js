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
})();
