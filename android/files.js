(() => {
  const corruptedKey = "slWebAndroidSystemCorrupted";
  const missingFileKey = "slWebAndroidMissingSystemFile";
  const deletedDownloadsKey = "slWebAndroidDeletedDownloads";
  const systemFiles = [
    { name: "Android framework", path: "/system/framework/framework.jar" },
    { name: "System launcher", path: "/system/app/Launcher.apk" },
    { name: "Virtual boot image", path: "/system/boot/boot.img" }
  ];
  const downloads = ["welcome.txt", "wallpaper.png", "notes.txt"];
  const systemList = document.querySelector("#systemFilesList");
  const downloadsList = document.querySelector("#downloadsList");
  const status = document.querySelector("#filesStatus");

  function readDeletedDownloads() {
    try {
      const value = JSON.parse(localStorage.getItem(deletedDownloadsKey) || "[]");
      return Array.isArray(value) ? value.filter((name) => typeof name === "string") : [];
    } catch (error) {
      status.textContent = `Download list could not be read: ${error.message}`;
      return [];
    }
  }

  function makeFileRow(file, isSystem) {
    const row = document.createElement("li");
    const description = document.createElement("span");
    description.textContent = `${file.name} — ${file.path || "Downloads"}`;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "settings-action";
    button.textContent = "Delete";
    button.addEventListener("click", () => {
      if (isSystem) {
        if (!window.confirm(`Delete the simulated system file "${file.name}"? Android will enter Recovery. No real files will be touched.`)) return;
        try {
          localStorage.setItem(missingFileKey, file.path);
          localStorage.setItem(corruptedKey, "true");
          window.location.href = "corrupted.html";
        } catch (error) {
          status.textContent = `The simulated system could not be changed: ${error.message}`;
        }
        return;
      }

      const removed = readDeletedDownloads();
      removed.push(file.name);
      try {
        localStorage.setItem(deletedDownloadsKey, JSON.stringify([...new Set(removed)]));
        render();
        status.textContent = `${file.name} was removed from simulated Downloads.`;
      } catch (error) {
        status.textContent = `The simulated file could not be deleted: ${error.message}`;
      }
    });
    row.append(description, button);
    return row;
  }

  function render() {
    systemList.replaceChildren(...systemFiles.map((file) => makeFileRow(file, true)));
    const deleted = readDeletedDownloads();
    downloadsList.replaceChildren(
      ...downloads
        .filter((name) => !deleted.includes(name))
        .map((name) => makeFileRow({ name }, false))
    );
  }

  render();
})();
