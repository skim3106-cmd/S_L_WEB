const CACHE_NAME = "s-l-web-v7";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./boot.html",
  "./boot.js",
  "./files.html",
  "./files.js",
  "./corrupted.html",
  "./corrupted.js",
  "./games.html",
  "./tools.html",
  "./tools.js",
  "./recovery.html",
  "./recovery.js",
  "./pin-lock.js",
  "./embed.html",
  "./showcase.html",
  "./stats.html",
  "./updates.html",
  "./settings.html",
  "./settings.js",
  "./lockscreen.html",
  "./lockscreen.js",
  "./screensaver.html",
  "./screensaver.js",
  "./device-ui.js",
  "./offline.html",
  "./styles.css",
  "./offline.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS.map((path) => new URL(path, self.registration.scope))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => Promise.all(
        cacheNames
          .filter((name) => name.startsWith("s-l-web-") && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request, { ignoreSearch: true });
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch (error) {
      if (cachedResponse) return cachedResponse;
      if (request.mode === "navigate") {
        const offlinePage = await cache.match(new URL("./offline.html", self.registration.scope));
        if (offlinePage) return offlinePage;
      }
      throw error;
    }
  })());
});
