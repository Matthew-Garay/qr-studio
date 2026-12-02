// QR Studio — PDF para imprenta: página con sangrado y marcas de corte (medidas en mm).
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.bleed = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const MARK_MARGIN = 8; // espacio para las marcas alrededor del sangrado
  const MARK_LEN = 5;
  const MARK_GAP = 2; // separación entre el sangrado y el inicio de la marca
  const r2 = (n) => Math.round(n * 1000) / 1000;

  function pageBox({ wMm, hMm, bleedMm = 0, marks = false }) {
    const m = marks ? MARK_MARGIN : 0;
    const off = bleedMm + m;
    const box = { pageW: r2(wMm + 2 * off), pageH: r2(hMm + 2 * off), artX: off, artY: off, marks: [] };
    if (!marks) return box;
    const x0 = off, x1 = off + wMm, y0 = off, y1 = off + hMm;
    const d = bleedMm + MARK_GAP; // las marcas empiezan fuera del sangrado
    for (const [x, sx] of [[x0, -1], [x1, 1]]) {
      for (const [y, sy] of [[y0, -1], [y1, 1]]) {
        box.marks.push({ x1: r2(x + sx * d), y1: y, x2: r2(x + sx * (d + MARK_LEN)), y2: y }); // horizontal
        box.marks.push({ x1: x, y1: r2(y + sy * d), x2: x, y2: r2(y + sy * (d + MARK_LEN)) }); // vertical
      }
    }
    return box;
  }

  const FILLED = ["border", "label-bottom", "label-top", "bubble", "wifi-card", "table-tent"];

  // Color con el que se extiende el diseño hasta el borde del sangrado. null: no hay fondo que extender.
  function outerColor(doc) {
    const f = doc.frame || {}, bg = (doc.style && doc.style.bg) || {};
    if (FILLED.includes(f.type)) return f.color;
    if (f.type === "sticker") return "#FFFFFF";
    if (bg.mode === "transparent") return null;
    if (bg.mode === "solid") return bg.c1;
    return bg.stops && bg.stops.length ? bg.stops[0].color : bg.c1;
  }

  return { pageBox, outerColor };
});
