// Luminancia de una imagen de fondo ya mezclada con el color de debajo, y su aviso de contraste.
const test = require("node:test");
const assert = require("node:assert/strict");
const IS = require("../js/core/imagestats.js");
const C = require("../js/core/checks.js");

const solid = (r, g, b, n = 64) => { const a = new Uint8ClampedArray(n * 4); for (let i = 0; i < n; i++) a.set([r, g, b, 255], i * 4); return a; };

test("negro al 0.35 sobre blanco da una luminancia media de 0.38", () => {
  const s = IS.lumaStats(solid(0, 0, 0), 0.35, "#FFFFFF");
  assert.ok(Math.abs(s.mean - 0.38) < 0.02, String(s.mean));
  assert.equal(s.p10, s.p90);
});

test("los píxeles transparentes cuentan como el color de debajo", () => {
  const a = new Uint8ClampedArray(4 * 4); // 4 píxeles transparentes
  assert.ok(Math.abs(IS.lumaStats(a, 0.7, "#FFFFFF").mean - 1) < 0.001);
});

test("p10 y p90 separan las zonas oscuras y claras", () => {
  const a = new Uint8ClampedArray(100 * 4);
  for (let i = 0; i < 100; i++) { const v = i < 50 ? 0 : 255; a.set([v, v, v, 255], i * 4); }
  const s = IS.lumaStats(a, 1, "#FFFFFF");
  assert.ok(s.p10 < 0.01 && s.p90 > 0.99);
});

const base = { fg: ["#17212B"], bg: ["#FFFFFF"], ecc: "M", logo: 0, quiet: 4, moduleCount: 25 };

test("imagen oscura al 0.7 con módulos #17212B: aviso grave con arreglo", () => {
  const s = IS.lumaStats(solid(0, 0, 0), 0.7, "#FFFFFF");
  const c = C.analyze(Object.assign({}, base, { bgImage: s })).find((x) => x.id === "bg-image");
  assert.equal(c.level, "bad");
  assert.equal(c.title, "Imagen de fondo con poco contraste");
  assert.deepEqual(c.fix, { label: "Bajar la intensidad", action: "bg-image-soft" });
});

test("imagen clara al 0.35: sin problema", () => {
  const s = IS.lumaStats(solid(200, 200, 200), 0.35, "#FFFFFF");
  assert.equal(C.analyze(Object.assign({}, base, { bgImage: s })).find((x) => x.id === "bg-image").level, "ok");
});

test("sin imagen no hay comprobación de imagen", () => {
  assert.equal(C.analyze(base).some((x) => x.id === "bg-image"), false);
});

test("photoFormat: WebP si se puede; si no, PNG cuando hay transparencia y JPEG si no", () => {
  assert.equal(IS.photoFormat(true, true), "webp");
  assert.equal(IS.photoFormat(false, true), "png");
  assert.equal(IS.photoFormat(false, false), "jpeg");
});

test("hasAlpha detecta píxeles transparentes", () => {
  assert.equal(IS.hasAlpha(new Uint8ClampedArray([1, 2, 3, 255, 4, 5, 6, 255])), false);
  assert.equal(IS.hasAlpha(new Uint8ClampedArray([1, 2, 3, 255, 4, 5, 6, 200])), true);
});
