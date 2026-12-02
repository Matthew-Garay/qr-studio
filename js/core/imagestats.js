// QR Studio — luminancia de la imagen de fondo tal como se verá: mezclada con el color de debajo.
// Devuelve la luminancia relativa (WCAG, 0..1) media y los percentiles 10 y 90.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.imagestats = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(String(hex).slice(i, i + 2), 16) || 0);

  function lumaStats(rgba, opacity, baseHex) {
    const base = rgb(baseHex);
    const n = Math.floor(rgba.length / 4);
    const values = new Float64Array(n);
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const a = (rgba[i * 4 + 3] / 255) * opacity;
      const mix = (k) => base[k] * (1 - a) + rgba[i * 4 + k] * a;
      const l = 0.2126 * lin(mix(0)) + 0.7152 * lin(mix(1)) + 0.0722 * lin(mix(2));
      values[i] = l;
      sum += l;
    }
    values.sort();
    const at = (p) => values[Math.min(n - 1, Math.floor(p * n))];
    return { p10: at(0.1), p90: at(0.9), mean: n ? sum / n : 0 };
  }

  function hasAlpha(rgba) {
    for (let i = 3; i < rgba.length; i += 4) if (rgba[i] < 255) return true;
    return false;
  }
  // Formato para guardar una foto: WebP si el navegador lo crea; si no, PNG cuando tiene
  // transparencia (JPEG la volvería negra) y JPEG cuando no la tiene.
  const photoFormat = (webpOk, alpha) => (webpOk ? "webp" : alpha ? "png" : "jpeg");

  return { lumaStats, hasAlpha, photoFormat };
});
