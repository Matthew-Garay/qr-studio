const test = require("node:test");
const assert = require("node:assert/strict");
// Los textos esperados están en español (en Node el idioma por defecto es el inglés).
require("../js/i18n.js").setLang("es");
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

// ---------- lote con columnas ----------
const EN = require("../js/core/encode.js");

test("parseCsv: BOM, ; y comillas con salto de línea", () => {
  assert.deepEqual(B.parseCsv('\uFEFFRed;Contraseña\n"Casa; 2";"a\nb"\n'), [["Red", "Contraseña"], ["Casa; 2", "a\nb"]]);
});

test("parseCsv: comas, comillas dobles escapadas y filas vacías", () => {
  assert.deepEqual(B.parseCsv('a,b\r\n"x ""y""",2\r\n\r\n3,4'), [["a", "b"], ['x "y"', "2"], ["3", "4"]]);
});

test("autoMap: «Nombre de la red» y «CONTRASEÑA» se asignan a ssid y password", () => {
  const map = B.autoMap(["Nombre de la red", "CONTRASEÑA", "Seguridad", "Archivo", "Texto del marco", "Subtítulo", "Otra"], EN.TYPES.wifi.fields);
  assert.deepEqual(map, ["ssid", "password", "enc", "_name", "_frameText", "_frameText2", null]);
});

test("autoMap: acepta la clave interna del campo", () => {
  assert.deepEqual(B.autoMap(["ssid", "password"], EN.TYPES.wifi.fields), ["ssid", "password"]);
});

test("buildRows: fila sin contraseña WPA da error en la fila 2 y las demás salen", () => {
  const rows = [["Casa", "clave1", "WPA"], ["Oficina", "", "WPA"], ["Libre", "", "nopass"]];
  const r = B.buildRows(rows, ["ssid", "password", "enc"], "wifi", EN);
  assert.equal(r.ok.length, 2);
  assert.equal(r.errors.length, 1);
  assert.equal(r.errors[0].row, 3); // fila de la hoja: el encabezado es la 1
  assert.match(r.errors[0].message, /contraseña/i);
  assert.equal(r.ok[0].data, "WIFI:T:WPA;S:Casa;P:clave1;;");
  assert.equal(r.ok[1].name, "codigo-003");
});

test("buildRows: nombre de archivo y texto del marco por fila", () => {
  const r = B.buildRows([["mesa-1", "https://a.com/1", "Mesa 1", "Terraza"]], ["_name", "url", "_frameText", "_frameText2"], "url", EN);
  assert.deepEqual(r.ok[0], { name: "mesa-1", fields: { url: "https://a.com/1" }, data: "https://a.com/1", frameText: "Mesa 1", frameText2: "Terraza" });
});

test("buildRows: los valores de un select se aceptan por su texto", () => {
  const r = B.buildRows([["Casa", "x", "WPA, WPA2 o WPA3"], ["Libre", "", "Sin contraseña"]], ["ssid", "password", "enc"], "wifi", EN);
  assert.equal(r.errors.length, 0);
  assert.match(r.ok[1].data, /T:nopass/);
});

test("templateCsv(wifi) incluye Nombre de la red;Seguridad;Contraseña", () => {
  const t = B.templateCsv("wifi", EN);
  assert.ok(t.startsWith("\uFEFF"));
  const [head, sample] = t.slice(1).trim().split("\n");
  assert.match(head, /^Nombre de la red;Seguridad;Contraseña;La red está oculta;Nombre del archivo;Texto del marco$/);
  assert.equal(sample.split(";").length, head.split(";").length);
  const back = B.buildRows(B.parseCsv(t).slice(1), B.autoMap(B.parseCsv(t)[0], EN.TYPES.wifi.fields), "wifi", EN);
  assert.equal(back.errors.length, 0, JSON.stringify(back.errors));
});

test("la plantilla de cada tipo se puede volver a leer sin errores", () => {
  for (const type of Object.keys(EN.TYPES)) {
    const rows = B.parseCsv(B.templateCsv(type, EN));
    const r = B.buildRows(rows.slice(1), B.autoMap(rows[0], EN.TYPES[type].fields), type, EN);
    assert.equal(r.errors.length, 0, type + ": " + JSON.stringify(r.errors));
    assert.equal(r.ok.length, 1, type);
  }
});

test("parseCsv recuerda la fila de la hoja aunque haya líneas vacías", () => {
  const rows = B.parseCsv("Red;Contraseña\nA;1\n\nB;\n");
  assert.equal(rows[1].line, 2);
  assert.equal(rows[2].line, 4);
  const r = B.buildRows(rows.slice(1), ["ssid", "password"], "wifi", EN);
  assert.equal(r.errors[0].row, 4);
});

test("buildRows: un valor de lista que no existe es un error de esa fila", () => {
  const r = B.buildRows([["Casa", "x", "WPA2-Personal"], ["Otra", "y", ""]], ["ssid", "password", "enc"], "wifi", EN);
  assert.equal(r.ok.length, 1);
  assert.equal(r.ok[0].fields.enc, undefined); // vacío: se usa el valor predeterminado
  assert.match(r.errors[0].message, /Seguridad: no se reconoce «WPA2-Personal»/);
});
