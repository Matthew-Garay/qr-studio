// QR Studio — colores principales de una imagen (para sugerir colores a partir del logo).
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.palette = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const hex = (n) => Math.round(n).toString(16).padStart(2, "0");

  // rgba: datos RGBA (como ImageData.data). Ignora píxeles transparentes y casi blancos.
  function dominantColors(rgba, k = 4) {
    const buckets = new Map();
    let total = 0;
    for (let i = 0; i < rgba.length; i += 4) {
      const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2], a = rgba[i + 3];
      if (a < 128 || (r > 235 && g > 235 && b > 235)) continue;
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      const e = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
      e.n++; e.r += r; e.g += g; e.b += b;
      buckets.set(key, e);
      total++;
    }
    return Array.from(buckets.values())
      .filter((e) => e.n >= total * 0.05)
      .sort((x, y) => y.n - x.n)
      .slice(0, k)
      .map((e) => ("#" + hex(e.r / e.n) + hex(e.g / e.n) + hex(e.b / e.n)).toUpperCase());
  }

  return { dominantColors };
});
