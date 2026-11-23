const test = require("node:test");
const assert = require("node:assert/strict");
const K = require("../js/core/color.js");

test("parseColor: acepta hex de 6 y 3 cifras, con o sin #", () => {
  assert.equal(K.parseColor("#1e3a8a"), "#1E3A8A");
  assert.equal(K.parseColor("1E3A8A"), "#1E3A8A");
  assert.equal(K.parseColor("#abc"), "#AABBCC");
  assert.equal(K.parseColor("  fff "), "#FFFFFF");
});

test("parseColor: acepta rgb() y tres números sueltos", () => {
  assert.equal(K.parseColor("rgb(30, 58, 138)"), "#1E3A8A");
  assert.equal(K.parseColor("rgba(30,58,138,0.5)"), "#1E3A8A");
  assert.equal(K.parseColor("30 58 138"), "#1E3A8A");
  assert.equal(K.parseColor("30,58,138"), "#1E3A8A");
});

test("parseColor: acepta hsl()", () => {
  assert.equal(K.parseColor("hsl(0, 100%, 50%)"), "#FF0000");
  assert.equal(K.parseColor("hsl(224 64% 33%)"), "#1E3B8A");
});

test("parseColor: rechaza lo que no es color", () => {
  assert.equal(K.parseColor("rojo"), null);
  assert.equal(K.parseColor("#12345"), null);
  assert.equal(K.parseColor("rgb(300, 0, 0)"), null);
  assert.equal(K.parseColor(""), null);
});

test("hex ↔ rgb", () => {
  assert.deepEqual(K.hexToRgb("#1E3A8A"), { r: 30, g: 58, b: 138 });
  assert.equal(K.rgbToHex({ r: 30, g: 58, b: 138 }), "#1E3A8A");
});

test("rgb ↔ hsv conserva el color", () => {
  for (const hex of ["#1E3A8A", "#FFFFFF", "#000000", "#C0392B", "#7F7F7F", "#00FF80"]) {
    assert.equal(K.rgbToHex(K.hsvToRgb(K.rgbToHsv(K.hexToRgb(hex)))), hex);
  }
});

test("rgb ↔ hsl conserva el color", () => {
  for (const hex of ["#1E3A8A", "#FFFFFF", "#000000", "#C0392B", "#00FF80"]) {
    const hsl = K.rgbToHsl(K.hexToRgb(hex));
    assert.equal(K.rgbToHex(K.hslToRgb(hsl)), hex);
  }
  assert.deepEqual(K.rgbToHsl({ r: 255, g: 0, b: 0 }), { h: 0, s: 100, l: 50 });
});

test("isComplete: solo se aplica en vivo un color terminado de escribir", () => {
  assert.equal(K.isComplete("#1E3A8A"), true);
  assert.equal(K.isComplete("1e3a8a"), true);
  assert.equal(K.isComplete("rgb(30, 58, 138)"), true);
  assert.equal(K.isComplete("hsl(224 64% 33%)"), true);
  assert.equal(K.isComplete("#1E3"), false);       // podría seguir hasta #1E3A8A
  assert.equal(K.isComplete("30 58 1"), false);    // podría seguir hasta 138
  assert.equal(K.isComplete("rgb(30, 58, 13"), false);
});
