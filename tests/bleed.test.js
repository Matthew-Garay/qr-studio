// Página del PDF con sangrado y marcas de corte, y el color que rellena el sangrado.
const test = require("node:test");
const assert = require("node:assert/strict");
const BL = require("../js/core/bleed.js");
const D = require("../js/core/defaults.js").DEFAULT_DOC;
const doc = (patch) => { const d = JSON.parse(JSON.stringify(D)); patch(d); return d; };

test("50×50 con 3 mm y marcas: página de 72×72 con el arte en (11,11)", () => {
  const p = BL.pageBox({ wMm: 50, hMm: 50, bleedMm: 3, marks: true });
  assert.deepEqual([p.pageW, p.pageH, p.artX, p.artY], [72, 72, 11, 11]);
  assert.equal(p.marks.length, 8);
});

test("las marcas miden 5 mm y no tocan el sangrado ni salen de la página", () => {
  const p = BL.pageBox({ wMm: 50, hMm: 70, bleedMm: 3, marks: true });
  for (const m of p.marks) {
    assert.equal(Math.hypot(m.x2 - m.x1, m.y2 - m.y1), 5);
    for (const [x, y] of [[m.x1, m.y1], [m.x2, m.y2]]) {
      assert.ok(x >= 0 && x <= p.pageW && y >= 0 && y <= p.pageH);
      const insideBleed = x > p.artX - 3 - 1e-9 && x < p.artX + 50 + 3 + 1e-9 && y > p.artY - 3 - 1e-9 && y < p.artY + 70 + 3 + 1e-9;
      assert.ok(!insideBleed, "marca dentro del sangrado: " + JSON.stringify(m));
    }
  }
});

test("sin sangrado ni marcas la página es el diseño", () => {
  const p = BL.pageBox({ wMm: 50, hMm: 60, bleedMm: 0, marks: false });
  assert.deepEqual([p.pageW, p.pageH, p.artX, p.artY, p.marks.length], [50, 60, 0, 0, 0]);
});

test("outerColor: marco con relleno, sticker, fondo liso, degradado y transparente", () => {
  assert.equal(BL.outerColor(doc((d) => { d.frame.type = "label-bottom"; d.frame.color = "#1F5135"; })), "#1F5135");
  assert.equal(BL.outerColor(doc((d) => { d.frame.type = "sticker"; })), "#FFFFFF");
  assert.equal(BL.outerColor(doc((d) => { d.style.bg.c1 = "#FFF7F0"; })), "#FFF7F0");
  // Un degradado no tiene un único color de borde: sin marco, no se ofrece sangrado.
  assert.equal(BL.outerColor(doc((d) => { d.style.bg.mode = "linear"; d.style.bg.stops = [{ offset: 0, color: "#EEEEEE" }, { offset: 1, color: "#000000" }]; })), null);
  assert.equal(BL.outerColor(doc((d) => { d.style.bg.mode = "radial"; })), null);
  assert.equal(BL.outerColor(doc((d) => { d.style.bg.mode = "radial"; d.frame.type = "border"; d.frame.color = "#0B2F73"; })), "#0B2F73");
  assert.equal(BL.outerColor(doc((d) => { d.style.bg.mode = "transparent"; })), null);
  assert.equal(BL.outerColor(doc((d) => { d.style.bg.mode = "transparent"; d.frame.type = "viewfinder"; })), null);
});
