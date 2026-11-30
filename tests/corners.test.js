// Qué esquina del código ocupa un punto: 0 superior izquierda, 1 superior derecha, 2 inferior izquierda.
const test = require("node:test");
const assert = require("node:assert/strict");
const Co = require("../js/core/corners.js");

test("cornerIndex reconoce las tres esquinas", () => {
  assert.equal(Co.cornerIndex(10, 10, 300), 0);
  assert.equal(Co.cornerIndex(280, 10, 300), 1);
  assert.equal(Co.cornerIndex(10, 280, 300), 2);
});

test("cornerIndex usa la posición del rect de la librería", () => {
  // rects reales de qr-code-styling a 300 px: (3,3), (199,3), (3,199) y sus centros (31,31)…
  assert.equal(Co.cornerIndex(199, 3, 300), 1);
  assert.equal(Co.cornerIndex(227, 31, 300), 1);
  assert.equal(Co.cornerIndex(31, 227, 300), 2);
});
