const CACHE_NAME = "rk-system-v17";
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
  "./pwa.js",
  "./icon-user-192.png",
  "./icon-user-512.png",
  "./icon-admin-192.png",
  "./icon-admin-512.png",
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
  // Network-first: online me hamesha naya code; slow/offline me cache.
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const opts = { ignoreSearch: request.mode === "navigate" };
      const net = fetch(request, { cache: "no-cache" }).then((res) => { if (res && res.ok) cache.put(request, res.clone()); return res; });
      event.waitUntil(net.catch(() => {}));
      const slow = new Promise((ok) => setTimeout(async () => ok(await cache.match(request, opts)), 3500));
      try { return (await Promise.race([net, slow])) || (await net); }
      catch (e) {
        return (await cache.match(request, opts)) || (request.mode === "navigate" && (await cache.match("./index.html"))) || Response.error();
      }
    })
  );
});
