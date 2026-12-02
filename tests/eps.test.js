// Conversor SVG → EPS: rutas, degradados, imágenes y cabecera.
const test = require("node:test");
const assert = require("node:assert/strict");
const Eps = require("../js/core/eps.js");
const I = [1, 0, 0, 1, 0, 0];

test("pathToPs: rect simple", () => {
  assert.equal(Eps.pathToPs("M0 0H10V10H0Z", I), "0 0 moveto 10 0 lineto 10 10 lineto 0 10 lineto closepath");
});

test("pathToPs: los comandos relativos dan lo mismo que los absolutos", () => {
  assert.equal(Eps.pathToPs("m0 0 l10 0 l0 10 h-10 z", I), Eps.pathToPs("M0 0 L10 0 L10 10 H0 Z", I));
});

test("pathToPs: un arco de 180° da 2 curveto que acaban en el punto final", () => {
  const ps = Eps.pathToPs("M0 0 A10 10 0 0 1 20 0", I);
  assert.equal((ps.match(/curveto/g) || []).length, 2);
  assert.match(ps, /20 0 curveto$/);
});

test("pathToPs: una cuadrática se convierte en una cúbica equivalente", () => {
  assert.equal(Eps.pathToPs("M0 0 Q10 10 20 0", I), "0 0 moveto 6.667 6.667 13.333 6.667 20 0 curveto");
});

test("pathToPs: S y T reflejan el punto de control anterior", () => {
  assert.equal(Eps.pathToPs("M0 0 C0 10 10 10 10 0 S20 -10 20 0", I),
    "0 0 moveto 0 10 10 10 10 0 curveto 10 -10 20 -10 20 0 curveto");
});

test("pathToPs: invierte Y con la matriz [1,0,0,-1,0,h]", () => {
  assert.equal(Eps.pathToPs("M0 0L10 10", [1, 0, 0, -1, 0, 100]), "0 100 moveto 10 90 lineto");
});

test("pathToPs: números con exponente y sin separadores", () => {
  assert.equal(Eps.pathToPs("M1e1-5L.5.5", I), "10 -5 moveto 0.5 0.5 lineto");
});

test("shading: 2 paradas → función tipo 2", () => {
  const s = Eps.shading([{ offset: 0, color: "#000000" }, { offset: 1, color: "#FFFFFF" }], "linear", { x0: 0, y0: 0, x1: 10, y1: 0 });
  assert.match(s, /\/ShadingType 2/);
  assert.match(s, /\/Coords \[0 0 10 0\]/);
  assert.match(s, /\/FunctionType 2 \/Domain \[0 1\] \/C0 \[0 0 0\] \/C1 \[1 1 1\] \/N 1/);
});

test("shading: 3 paradas → función tipo 3 con 2 subfunciones y Bounds [0.5]", () => {
  const s = Eps.shading([{ offset: 0, color: "#FF0000" }, { offset: 0.5, color: "#00FF00" }, { offset: 1, color: "#0000FF" }], "radial", { x0: 5, y0: 5, r0: 0, x1: 5, y1: 5, r1: 5 });
  assert.match(s, /\/ShadingType 3/);
  assert.match(s, /\/FunctionType 3/);
  assert.equal((s.match(/\/FunctionType 2/g) || []).length, 2);
  assert.match(s, /\/Bounds \[0.5\]/);
  assert.match(s, /\/Encode \[0 1 0 1\]/);
});

test("shading: paradas que no empiezan en 0 se extienden a los extremos", () => {
  const s = Eps.shading([{ offset: 0.2, color: "#FF0000" }, { offset: 0.8, color: "#0000FF" }], "linear", { x0: 0, y0: 0, x1: 1, y1: 0 });
  assert.match(s, /\/Bounds \[0.2 0.8\]/);
});

test("imageHex: compone la transparencia sobre el color de fondo", () => {
  const rgba = new Uint8ClampedArray([255, 0, 0, 128, 0, 0, 255, 255]);
  assert.equal(Eps.imageHex(rgba, 2, 1, "#FFFFFF").replace(/\s/g, ""), "FF7F7F0000FF");
});

test("wrap: BoundingBox redondea hacia arriba y empieza por %!PS-Adobe-3.0 EPSF-3.0", () => {
  const e = Eps.wrap("0 0 moveto", 141.73, 170.2, "qr (prueba)");
  assert.ok(e.startsWith("%!PS-Adobe-3.0 EPSF-3.0\n"));
  assert.match(e, /\n%%BoundingBox: 0 0 142 171\n/);
  assert.match(e, /\n%%HiResBoundingBox: 0 0 141.73 170.2\n/);
  assert.match(e, /\n%%Title: qr \(prueba\)\n/);
  assert.match(e, /\n%%Creator: QR Studio\n/);
  assert.match(e, /\n%%LanguageLevel: 3\n/);
  assert.match(e, /showpage\n%%EOF\n$/);
});
