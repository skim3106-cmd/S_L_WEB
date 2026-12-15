(() => {
  const tapCountKey = "slWebRecoveryTapCount";
  const unlockedKey = "slWebRecoveryAdvancedUnlocked";
  const advancedSection = document.querySelector("#advancedRecovery");
  const recoveryHint = document.querySelector("#recoveryHint");
  const recoveryStatus = document.querySelector("#recoveryStatus");
  const systemRecovery = document.querySelector("#androidSystemRecovery");
  const systemRecoveryMessage = document.querySelector("#androidSystemRecoveryMessage");

  try {
    if (localStorage.getItem("slWebAndroidSystemCorrupted") === "true") {
      const missingFile = localStorage.getItem("slWebAndroidMissingSystemFile");
      systemRecovery.hidden = false;
      if (missingFile) {
        systemRecoveryMessage.textContent = `The simulated system file ${missingFile} is missing. Restore the demo system to boot Android again.`;
      }
    }
  } catch (error) {
    recoveryHint.textContent = `Android recovery status is unavailable: ${error.message}`;
  }

  let advancedUnlocked = false;
  try {
    advancedUnlocked = localStorage.getItem(unlockedKey) === "true";
    const taps = Math.min(10, Math.max(0, Number(localStorage.getItem(tapCountKey)) || 0));
    if (advancedUnlocked || taps >= 10) {
      advancedSection.hidden = false;
    } else {
      recoveryHint.textContent = `Advanced settings are locked. Open Recovery ${10 - taps} more time(s) from an app icon to unlock them.`;
    }
  } catch (error) {
    recoveryHint.textContent = `Recovery unlock status is unavailable: ${error.message}`;
  }

  document.querySelector("#reloadWebsite").addEventListener("click", () => {
    window.location.reload();
  });

  document.querySelector("#restoreAndroidSystem").addEventListener("click", () => {
    try {
      localStorage.removeItem("slWebAndroidSystemCorrupted");
      localStorage.removeItem("slWebAndroidMissingSystemFile");
      localStorage.removeItem("slWebAndroidDeletedDownloads");
      recoveryStatus.textContent = "The simulated Android system was restored. Returning to Android…";
      window.setTimeout(() => {
        window.location.href = "index.html";
      }, 900);
    } catch (error) {
      recoveryStatus.textContent = `Android could not be restored: ${error.message}`;
    }
  });

  document.querySelector("#resetWebsitePreferences").addEventListener("click", () => {
    try {
      window.AndroidWebSettings.save(window.AndroidWebSettings.defaults);
      recoveryStatus.textContent = "Website display preferences were reset.";
    } catch (error) {
      recoveryStatus.textContent = `Preferences could not be saved: ${error.message}`;
    }
  });

  document.querySelector("#checkOfflineSupport").addEventListener("click", async () => {
    if (!("serviceWorker" in navigator)) {
      recoveryStatus.textContent = "Offline support is not available in this browser.";
      return;
    }
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        recoveryStatus.textContent = "Offline support is not registered for this site.";
        return;
      }
      await registration.update();
      recoveryStatus.textContent = "Offline support is active and has checked for an update.";
    } catch (error) {
      recoveryStatus.textContent = `Offline support could not be checked: ${error.message}`;
    }
  });
})();
