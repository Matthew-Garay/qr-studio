// Unidades físicas (cm, mm, in) y ppp guardados dentro de PNG y JPG.
const test = require("node:test");
const assert = require("node:assert/strict");
const U = require("../js/core/units.js");
const DPI = require("../js/core/dpi.js");

// PNG de 1×1 y JPEG de 1×1 (JFIF) mínimos.
const PNG_1x1 = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const JPG_1x1 = Buffer.from("/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=", "base64");

// CRC32 de referencia, independiente del de dpi.js.
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (const b of buf) { c = (crc ^ b) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crc = (crc >>> 8) ^ c; }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunks(png) {
  const out = [];
  for (let i = 8; i < png.length;) {
    const len = png.readUInt32BE(i), type = png.toString("latin1", i + 4, i + 8);
    out.push({ type, data: png.subarray(i + 8, i + 8 + len), crc: png.readUInt32BE(i + 8 + len), raw: png.subarray(i + 4, i + 8 + len) });
    i += 12 + len;
  }
  return out;
}

test("pxFor: 5 cm a 300 ppp = 591 px", () => assert.equal(U.pxFor(5, "cm", 300), 591));
test("pxFor: 2 in a 600 ppp = 1200 px", () => assert.equal(U.pxFor(2, "in", 600), 1200));
test("pxFor: 50 mm a 300 ppp = 591 px", () => assert.equal(U.pxFor(50, "mm", 300), 591));

test("toMm y fromMm van y vuelven", () => {
  assert.equal(U.toMm(2, "in"), 50.8);
  assert.equal(U.fromMm(50.8, "in"), 2);
  assert.equal(U.fromMm(50, "cm"), 5);
});

test("format usa coma decimal y la unidad", () => {
  assert.equal(U.format(50, "cm"), "5 cm");
  assert.equal(U.format(52, "cm"), "5,2 cm");
  assert.equal(U.format(50, "mm"), "50 mm");
  assert.equal(U.format(50, "in"), "1,97 in");
});

test("setPngDpi escribe pHYs de 11811 px/m para 300 ppp justo después de IHDR y el CRC es válido", () => {
  const out = Buffer.from(DPI.setPngDpi(new Uint8Array(PNG_1x1), 300));
  const list = chunks(out);
  assert.equal(list[0].type, "IHDR");
  assert.equal(list[1].type, "pHYs");
  const p = list[1];
  assert.equal(p.data.readUInt32BE(0), 11811);
  assert.equal(p.data.readUInt32BE(4), 11811);
  assert.equal(p.data[8], 1);
  assert.equal(p.crc, crc32(p.raw));
});

test("setPngDpi sustituye un pHYs existente en vez de duplicarlo", () => {
  const once = DPI.setPngDpi(new Uint8Array(PNG_1x1), 300);
  const twice = Buffer.from(DPI.setPngDpi(once, 600));
  const ph = chunks(twice).filter((c) => c.type === "pHYs");
  assert.equal(ph.length, 1);
  assert.equal(ph[0].data.readUInt32BE(0), 23622);
});

test("setJpegDpi actualiza la densidad JFIF", () => {
  const out = Buffer.from(DPI.setJpegDpi(new Uint8Array(JPG_1x1), 300));
  assert.equal(out.toString("latin1", 6, 11), "JFIF\0");
  assert.equal(out[13], 1); // unidades: puntos por pulgada
  assert.equal(out.readUInt16BE(14), 300);
  assert.equal(out.readUInt16BE(16), 300);
  assert.equal(out.length, JPG_1x1.length);
});

test("setJpegDpi añade JFIF si el JPEG no lo tiene", () => {
  const app0Len = JPG_1x1.readUInt16BE(4);
  const noJfif = Buffer.concat([JPG_1x1.subarray(0, 2), JPG_1x1.subarray(4 + app0Len)]);
  const out = Buffer.from(DPI.setJpegDpi(new Uint8Array(noJfif), 600));
  assert.equal(out[0], 0xff); assert.equal(out[1], 0xd8);
  assert.equal(out[2], 0xff); assert.equal(out[3], 0xe0);
  assert.equal(out.toString("latin1", 6, 11), "JFIF\0");
  assert.equal(out.readUInt16BE(14), 600);
});
