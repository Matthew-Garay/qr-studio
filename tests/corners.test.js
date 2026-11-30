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

test("alignmentCenters: versión 1 no tiene, la 2 tiene uno y la 7 seis", () => {
  assert.deepEqual(Co.alignmentCenters(1), []);
  assert.deepEqual(Co.alignmentCenters(2), [[18, 18]]);
  assert.equal(Co.alignmentCenters(7).length, 6);
  // nunca encima de los patrones de las esquinas
  assert.ok(!Co.alignmentCenters(7).some(([r, c]) => (r === 6 && c === 6) || (r === 6 && c === 38) || (r === 38 && c === 6)));
});

test("isAlignmentModule marca el cuadrado de 5×5 alrededor del centro", () => {
  assert.equal(Co.isAlignmentModule(18, 18, 2), true);
  assert.equal(Co.isAlignmentModule(16, 20, 2), true);
  assert.equal(Co.isAlignmentModule(15, 18, 2), false);
  assert.equal(Co.isAlignmentModule(10, 10, 1), false);
});
