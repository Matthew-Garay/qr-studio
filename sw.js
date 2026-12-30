// QR Studio — service worker: guarda la app para que funcione sin conexión.
const CACHE = "qr-studio-v13";
const ASSETS = [
  "./", "./index.html", "./css/style.css", "./manifest.webmanifest", "./icons/icon.svg", "./icons/icon-192.png", "./icons/favicon-32.png", "./icons/apple-touch-icon.png",
  "./fonts/bricolage-latin-wght.woff2", "./fonts/inter-700.woff2", "./fonts/dm-serif-400.woff2", "./fonts/space-mono-700.woff2",
  "./fonts/caveat-700.woff2", "./fonts/archivo-black-400.woff2",
  "./js/boot.js", "./js/i18n.js", "./js/i18n/en.js", "./js/i18n/fr.js", "./js/i18n/de.js", "./js/i18n/pt.js", "./js/i18n/zh.js", "./js/i18n/hi.js", "./js/i18n/ar.js", "./js/i18n/ru.js", "./js/i18n/ja.js", "./js/i18n/zh-TW.js", "./js/i18n/ko.js", "./js/i18n/it.js", "./js/i18n/id.js", "./js/i18n/bn.js", "./js/i18n/ur.js",
  "./js/app.js", "./js/extras.js", "./js/render.js", "./js/logo.js", "./js/icons.js", "./js/font-data.js", "./js/fonts.js",
  "./js/core/encode.js", "./js/core/checks.js", "./js/core/zip.js", "./js/core/batch.js", "./js/core/defaults.js", "./js/core/sanitize.js",
  "./js/core/parse.js", "./js/core/sheet.js", "./js/core/share.js", "./js/core/palette.js", "./js/core/color.js", "./js/colorpicker.js", "./js/gradient-editor.js", "./js/core/stops.js", "./js/core/corners.js", "./js/core/framelines.js", "./js/core/units.js", "./js/core/dpi.js", "./js/core/bleed.js", "./js/core/eps.js", "./js/vendor/opentype.min.js", "./js/core/imagestats.js",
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
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Las direcciones con parámetros (?texto=… de «Compartir», atajos) pueden llevar datos privados:
  // nunca se guardan en caché. Sin conexión se sirve la página principal.
  if (url.search) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true })));
    return;
  }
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
