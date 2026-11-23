// QR Studio — arranque: se ejecuta antes de pintar la página.
(function () {
  // Tema guardado, para evitar el parpadeo al cargar.
  try { var t = localStorage.getItem("qrstudio.tema"); if (t) document.documentElement.dataset.theme = t; } catch (e) {}

  // Servida por http(s): política de seguridad, manifiesto (app instalable) y precarga de la fuente.
  // Con doble clic (file://) el navegador bloquea estos recursos, así que no se añaden.
  if (/^https?:$/.test(location.protocol)) {
    var csp = [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      "connect-src 'self' data: blob:", // la librería del QR lee el logo (data:) con una petición interna
      "media-src 'self' blob: mediastream:",
      "worker-src 'self'",
      "manifest-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'none'"
    ].join("; ");
    document.write(
      '<meta http-equiv="Content-Security-Policy" content="' + csp + '">' +
      '<link rel="manifest" href="./manifest.webmanifest">' +
      '<link rel="preload" href="./fonts/bricolage-latin-wght.woff2" as="font" type="font/woff2" crossorigin>'
    );
  }
})();
