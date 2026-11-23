// QR Studio — hoja de impresión: reparte copias del código en una página A4 o Carta.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.sheet = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const PAGES = { a4: { label: "A4", w: 210, h: 297 }, letter: { label: "Carta", w: 215.9, h: 279.4 } };
  const round = (n) => Math.round(n * 100) / 100;

  // aspect = alto / ancho del diseño (los marcos con texto son más altos que anchos).
  function layoutSheet({ page = "a4", sizeMm = 50, gapMm = 5, marginMm = 10, aspect = 1, copies = Infinity }) {
    const p = PAGES[page] || PAGES.a4;
    const w = sizeMm, h = round(sizeMm * aspect);
    const cols = Math.max(0, Math.floor((p.w - 2 * marginMm + gapMm) / (w + gapMm)));
    const rows = Math.max(0, Math.floor((p.h - 2 * marginMm + gapMm) / (h + gapMm)));
    const total = Math.min(cols * rows, Math.max(0, Math.floor(copies)));
    const usedCols = Math.min(cols, total);
    const usedRows = usedCols ? Math.ceil(total / usedCols) : 0;
    const x0 = (p.w - (usedCols * w + (usedCols - 1) * gapMm)) / 2;
    const y0 = (p.h - (usedRows * h + (usedRows - 1) * gapMm)) / 2;
    const items = [];
    for (let i = 0; i < total; i++) {
      const c = i % usedCols, r = Math.floor(i / usedCols);
      items.push({ x: round(x0 + c * (w + gapMm)), y: round(y0 + r * (h + gapMm)), w, h });
    }
    return { pageW: p.w, pageH: p.h, cols, rows, capacity: cols * rows, items };
  }

  return { layoutSheet, PAGES };
});
