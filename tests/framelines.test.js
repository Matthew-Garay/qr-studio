// Líneas de texto de la tarjeta Wi-Fi.
const test = require("node:test");
const assert = require("node:assert/strict");
// Los textos esperados están en español (en Node el idioma por defecto es el inglés).
require("../js/i18n.js").setLang("es");
const FL = require("../js/core/framelines.js");

const doc = (type, wifi, frame) => ({ type, content: { wifi }, frame: Object.assign({ text: "Wi-Fi gratis", text2: "", showPassword: true }, frame) });

test("Wi-Fi con contraseña: red y contraseña", () => {
  assert.deepEqual(FL.wifiLines(doc("wifi", { ssid: "Casa", password: "abc 123", enc: "WPA" })),
    { title: "Wi-Fi gratis", lines: ["Red: Casa", "Contraseña: abc 123"] });
});

test("red abierta: solo el nombre", () => {
  assert.deepEqual(FL.wifiLines(doc("wifi", { ssid: "Libre", enc: "nopass", password: "x" })).lines, ["Red: Libre"]);
});

test("sin mostrar la contraseña: solo el nombre", () => {
  assert.deepEqual(FL.wifiLines(doc("wifi", { ssid: "Casa", password: "p", enc: "WPA" }, { showPassword: false })).lines, ["Red: Casa"]);
});

test("otro tipo de contenido usa el subtítulo", () => {
  assert.deepEqual(FL.wifiLines(doc("url", {}, { text: "Menú", text2: "Escanea para pedir" })), { title: "Menú", lines: ["Escanea para pedir"] });
  assert.deepEqual(FL.wifiLines(doc("url", {}, { text2: "  " })).lines, []);
});

test("sin título usa «Wi-Fi gratis»", () => {
  assert.equal(FL.wifiLines(doc("wifi", { ssid: "A", enc: "nopass" }, { text: " " })).title, "Wi-Fi gratis");
});
