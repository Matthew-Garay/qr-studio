const test = require("node:test");
const assert = require("node:assert/strict");
const Z = require("../js/core/zip.js");
const B = require("../js/core/batch.js");

test("crc32 coincide con el valor de referencia", () => {
  assert.equal(Z.crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
});

test("makeZip produce cabeceras y directorio central válidos", () => {
  const files = [
    { name: "a.txt", data: new TextEncoder().encode("hola") },
    { name: "carpeta/ñ.txt", data: new TextEncoder().encode("adiós") }
  ];
  const zip = Z.makeZip(files);
  const dv = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  assert.equal(dv.getUint32(0, true), 0x04034b50);
  const eocd = zip.byteLength - 22;
  assert.equal(dv.getUint32(eocd, true), 0x06054b50);
  assert.equal(dv.getUint16(eocd + 10, true), 2);
  const cdOffset = dv.getUint32(eocd + 16, true);
  assert.equal(dv.getUint32(cdOffset, true), 0x02014b50);
});

test("parseBatch: una línea por código, ignora líneas vacías y nombra en orden", () => {
  const r = B.parseBatch("https://a.com\n\n  https://b.com  \n", { namesInFirstColumn: false });
  assert.deepEqual(r, [
    { name: "codigo-001", data: "https://a.com" },
    { name: "codigo-002", data: "https://b.com" }
  ]);
});

test("parseBatch: CSV con nombre en la primera columna y comillas", () => {
  const r = B.parseBatch('nombre,contenido\nMesa 1,"https://x.com/?a=1,2"\n"Mesa ""VIP""",https://x.com/vip', { namesInFirstColumn: true });
  assert.deepEqual(r, [
    { name: "Mesa 1", data: "https://x.com/?a=1,2" },
    { name: 'Mesa "VIP"', data: "https://x.com/vip" }
  ]);
});

test("parseBatch: también acepta punto y coma como separador", () => {
  const r = B.parseBatch("Mesa 1;https://x.com/1\nMesa 2;https://x.com/2", { namesInFirstColumn: true });
  assert.equal(r[1].name, "Mesa 2");
  assert.equal(r[1].data, "https://x.com/2");
});

test("safeName: limpia caracteres no válidos y evita duplicados", () => {
  const used = new Set();
  assert.equal(B.safeName("Mesa: 1/2", used), "Mesa_ 1_2");
  assert.equal(B.safeName("Mesa: 1/2", used), "Mesa_ 1_2-2");
});

test("parseBatch: pegado desde hoja de cálculo sin nombres usa la primera columna como contenido", () => {
  const r = B.parseBatch("https://a.com\thttps://x\nhttps://b.com\t", { namesInFirstColumn: false });
  assert.deepEqual(r, [
    { name: "codigo-001", data: "https://a.com" },
    { name: "codigo-002", data: "https://b.com" }
  ]);
});

test("parseBatch: pegado desde hoja de cálculo con nombres en la primera columna", () => {
  const r = B.parseBatch("Nombre\tEnlace\nMesa 1\thttps://a.com\nMesa 2\thttps://b.com", { namesInFirstColumn: true });
  assert.deepEqual(r, [
    { name: "Mesa 1", data: "https://a.com" },
    { name: "Mesa 2", data: "https://b.com" }
  ]);
});
