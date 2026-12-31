const CACHE_NAME = "rk-system-v16";
const APP_FILES = [
  "./",
  "./index.html",
  "./admin.html",
  "./entry.html",
  "./mobile.html",
  "./tv.html",
  "./tvorder.html",
  "./order.html",
  "./common.js",
  "./admin-ext.js",
  "./reports.js",
  "./report-core.js",
  "./users.js",
  "./brand.js",
  "./passlogin.js",
  "./profile.html",
  "./manifest.json",
  "./manifest_admin.json",
  "./manifest_user.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  // Firebase/CDN/cross-origin ko mat chhedo.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  // Stale-while-revalidate: cache se turant dikhao, background me naya le aao.
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request, { ignoreSearch: request.mode === "navigate" });
      const net = fetch(request).then((res) => { if (res && res.ok) cache.put(request, res.clone()); return res; }).catch(() => null);
      if (cached) { event.waitUntil(net); return cached; }
      const res = await net;
      if (res) return res;
      if (request.mode === "navigate") return (await cache.match("./index.html")) || Response.error();
      return Response.error();
    })
  );
});
