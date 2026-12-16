// QR Studio — esquinas del código: qué esquina ocupa un punto del SVG de la librería.
// 0 = superior izquierda, 1 = superior derecha, 2 = inferior izquierda.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.corners = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function cornerIndex(x, y, qrSize) {
    const half = qrSize / 2;
    if (y >= half) return 2;
    return x >= half ? 1 : 0;
  }

  // Posiciones de los patrones de alineación por versión (norma ISO/IEC 18004, anexo E).
  const ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50],
    [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82],
    [6, 30, 58, 86], [6, 34, 62, 90], [6, 28, 50, 72, 94], [6, 26, 50, 74, 98], [6, 30, 54, 78, 102], [6, 28, 54, 80, 106],
    [6, 32, 58, 84, 110], [6, 30, 58, 86, 114], [6, 34, 62, 90, 118], [6, 26, 50, 74, 98, 122], [6, 30, 54, 78, 102, 126],
    [6, 26, 52, 78, 104, 130], [6, 30, 56, 82, 108, 134], [6, 34, 60, 86, 112, 138], [6, 30, 58, 86, 114, 142],
    [6, 34, 62, 90, 118, 146], [6, 30, 54, 78, 102, 126, 150], [6, 24, 50, 76, 102, 128, 154], [6, 28, 54, 80, 106, 132, 158],
    [6, 32, 58, 84, 110, 136, 162], [6, 26, 54, 82, 110, 138, 166], [6, 30, 58, 86, 114, 142, 170]];

  // Centros [fila, columna] de los patrones de alineación, sin los que caerían sobre las esquinas.
  function alignmentCenters(version) {
    const list = ALIGN[version] || [];
    if (!list.length) return [];
    const first = list[0], last = list[list.length - 1];
    const out = [];
    for (const r of list) for (const c of list) {
      if ((r === first && c === first) || (r === first && c === last) || (r === last && c === first)) continue;
      out.push([r, c]);
    }
    return out;
  }

  function isAlignmentModule(row, col, version) {
    return alignmentCenters(version).some(([r, c]) => Math.abs(row - r) <= 2 && Math.abs(col - c) <= 2);
  }

  return { cornerIndex, alignmentCenters, isAlignmentModule };
});
