// QR Studio — medidas físicas: centímetros, milímetros y pulgadas.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.units = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const MM = { mm: 1, cm: 10, in: 25.4 };
  const DECIMALS = { mm: 0, cm: 1, in: 2 };
  const round = (n, d) => Math.round(n * Math.pow(10, d)) / Math.pow(10, d);

  const toMm = (v, unit) => round(Number(v) * (MM[unit] || 10), 6);
  const fromMm = (mm, unit) => round(Number(mm) / (MM[unit] || 10), 6);
  // Píxeles para un ancho físico a una resolución dada (ppp = puntos por pulgada).
  const pxFor = (physical, unit, dpi) => Math.round((toMm(physical, unit) / 25.4) * dpi);
  // «5 cm», «5,2 cm», «50 mm», «1,97 in».
  function format(mm, unit) {
    const u = MM[unit] ? unit : "cm";
    return String(round(fromMm(mm, u), DECIMALS[u])).replace(".", ",") + " " + u;
  }

  return { toMm, fromMm, pxFor, format, UNITS: ["cm", "mm", "in"] };
});
