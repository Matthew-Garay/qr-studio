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

  return { cornerIndex };
});
