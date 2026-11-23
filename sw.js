// QR Studio — service worker: guarda la app para que funcione sin conexión.
const CACHE = "qr-studio-v3";
const ASSETS = [
  "./", "./index.html", "./css/style.css", "./manifest.webmanifest", "./icons/icon.svg",
  "./fonts/bricolage-latin-wght.woff2",
  "./js/app.js", "./js/extras.js", "./js/render.js", "./js/icons.js", "./js/font-data.js",
  "./js/core/encode.js", "./js/core/checks.js", "./js/core/zip.js", "./js/core/batch.js", "./js/core/sanitize.js",
  "./js/core/parse.js", "./js/core/sheet.js", "./js/core/share.js", "./js/core/palette.js",
  "./js/vendor/qr-code-styling.js", "./js/vendor/jspdf.umd.min.js", "./js/vendor/jsQR.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero (para recibir actualizaciones) y caché si no hay conexión.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
