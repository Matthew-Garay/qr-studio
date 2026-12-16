const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../js/core/checks.js");

const base = { fg: ["#000000"], bg: ["#ffffff"], ecc: "M", logo: 0, quiet: 4, moduleCount: 25 };
const byId = (list, id) => list.find((c) => c.id === id);

test("contraste: negro sobre blanco es 21:1", () => {
  assert.equal(Math.round(C.contrast("#000", "#fff")), 21);
});

test("contraste: amarillo claro sobre blanco se marca como malo", () => {
  const r = C.analyze({ ...base, fg: ["#f5e663"] });
  assert.equal(byId(r, "contrast").level, "bad");
});

test("contraste: el peor color del degradado manda", () => {
  const r = C.analyze({ ...base, fg: ["#000000", "#c8c8c8"] });
  assert.notEqual(byId(r, "contrast").level, "ok");
});

test("colores invertidos generan aviso", () => {
  const r = C.analyze({ ...base, fg: ["#ffffff"], bg: ["#000000"] });
  assert.equal(byId(r, "contrast").level, "warn");
});

test("fondo transparente avisa que depende de dónde se ponga", () => {
  const r = C.analyze({ ...base, bg: null });
  assert.equal(byId(r, "contrast").level, "warn");
});

test("logo con corrección baja sugiere subir a H", () => {
  const r = C.analyze({ ...base, logo: 0.3, ecc: "L" });
  const l = byId(r, "logo");
  assert.notEqual(l.level, "ok");
  assert.equal(l.fix && l.fix.action, "ecc-h");
});

test("logo moderado con H es correcto", () => {
  assert.equal(byId(C.analyze({ ...base, logo: 0.3, ecc: "H" }), "logo").level, "ok");
});

test("sin logo no aparece la comprobación de logo", () => {
  assert.equal(byId(C.analyze(base), "logo"), undefined);
});

test("margen: 4 módulos bien, 2 aviso, 0 mal", () => {
  assert.equal(byId(C.analyze({ ...base, quiet: 4 }), "quiet").level, "ok");
  assert.equal(byId(C.analyze({ ...base, quiet: 2 }), "quiet").level, "warn");
  assert.equal(byId(C.analyze({ ...base, quiet: 0 }), "quiet").level, "bad");
});

test("densidad: muchos módulos generan aviso o error", () => {
  assert.equal(byId(C.analyze({ ...base, moduleCount: 33 }), "density").level, "ok");
  assert.equal(byId(C.analyze({ ...base, moduleCount: 77 }), "density").level, "warn");
  assert.equal(byId(C.analyze({ ...base, moduleCount: 117 }), "density").level, "bad");
});

test("tamaño mínimo de impresión nunca baja de 2 cm", () => {
  assert.equal(C.minPrintCm(21, 4), 2);
  assert.ok(C.minPrintCm(77, 4) > 3);
});

test("módulos al 70 % suben el tamaño mínimo y avisan", () => {
  const r = C.analyze({ fg: ["#000000"], bg: ["#FFFFFF"], ecc: "M", logo: 0, quiet: 4, moduleCount: 29, dotScale: 0.7 });
  const dots = r.find((c) => c.id === "dots");
  assert.ok(dots, "falta el aviso de módulos finos");
  assert.equal(dots.level, "warn");
  assert.equal(dots.title, "Módulos finos");
  assert.match(dots.detail, /imprímelo más grande/i);
  assert.equal(C.minPrintCm(29, 4, 0.7), 2.2);
  assert.match(r.find((c) => c.id === "density").title, /2.2 cm/);
});

test("dotScale 1 o 0.8 no añade aviso de módulos finos", () => {
  for (const s of [1, 0.8, undefined]) {
    const r = C.analyze({ fg: ["#000000"], bg: ["#FFFFFF"], ecc: "M", logo: 0, quiet: 4, moduleCount: 29, dotScale: s });
    assert.equal(r.some((c) => c.id === "dots"), false, String(s));
  }
  assert.equal(C.minPrintCm(29, 4), 2);
});
