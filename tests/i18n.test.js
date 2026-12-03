const test = require("node:test");
const assert = require("node:assert/strict");
const I = require("../js/i18n.js");
const C = require("../js/core/checks.js");
const E = require("../js/core/encode.js");

const LANGS = ["en", "fr", "de"];
const placeholders = (s) => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort();
const SPANISH_KEYS = Object.keys(I.DICT.en);

test("t: devuelve el español por defecto y rellena los marcadores", () => {
  I.setLang("es");
  assert.equal(I.t("Estilo {0} aplicado", 2), "Estilo 2 aplicado");
  assert.equal(I.t("Biblioteca"), "Biblioteca");
});

test("t: cada idioma usa su diccionario y conserva los marcadores", () => {
  const expected = { en: ["Style 2 applied", "Library"], fr: ["Style 2 appliqué", "Bibliothèque"], de: ["Stil 2 angewendet", "Bibliothek"] };
  for (const code of LANGS) {
    I.setLang(code);
    assert.equal(I.t("Estilo {0} aplicado", 2), expected[code][0], code);
    assert.equal(I.t("Biblioteca"), expected[code][1], code);
  }
  I.setLang("es");
});

test("t: una clave sin traducción se muestra en español", () => {
  for (const code of LANGS) {
    I.setLang(code);
    assert.equal(I.t("Clave que no existe {0}", 1), "Clave que no existe 1");
  }
  I.setLang("es");
});

test("los idiomas son los mismos que el instalador de Office, en su orden", () => {
  assert.deepEqual(I.LANGS.map((l) => l.code), ["en", "es", "fr", "de"]);
});

test("cada diccionario tiene exactamente las mismas claves que el inglés", () => {
  for (const code of LANGS) {
    const missing = SPANISH_KEYS.filter((k) => !(k in I.DICT[code]));
    const extra = Object.keys(I.DICT[code]).filter((k) => !(k in I.DICT.en));
    assert.deepEqual(missing, [], `${code}: faltan claves`);
    assert.deepEqual(extra, [], `${code}: claves que no existen en español`);
  }
});

test("cada traducción conserva los mismos marcadores {n} que su clave", () => {
  for (const code of LANGS) {
    for (const key of SPANISH_KEYS) {
      assert.deepEqual(placeholders(I.DICT[code][key]), placeholders(key), `${code}: «${key}»`);
    }
  }
});

test("ninguna traducción está vacía", () => {
  for (const code of LANGS) {
    for (const key of SPANISH_KEYS) {
      assert.ok(I.DICT[code][key].trim().length > 0, `${code}: traducción vacía para «${key}»`);
    }
  }
});

test("los avisos de legibilidad se traducen", () => {
  const input = { fg: ["#000000"], bg: ["#ffffff"], ecc: "M", logo: 0.3, quiet: 4, moduleCount: 30 };
  I.setLang("en");
  assert.ok(C.analyze(input).map((x) => x.title).includes("Large logo for correction M"));
  I.setLang("fr");
  assert.ok(C.analyze(input).map((x) => x.title).includes("Logo trop grand pour la correction M"));
  I.setLang("de");
  assert.ok(C.analyze(input).map((x) => x.title).includes("Logo zu groß für die Korrektur M"));
  I.setLang("es");
  assert.ok(C.analyze(input).map((x) => x.title).includes("Logo grande para la corrección M"));
});

test("las etiquetas de formato se traducen", () => {
  const sms = { phone: "5512345678", message: "hola" };
  I.setLang("en");
  assert.equal(E.build("sms", sms).label, "SMS to 5512345678");
  I.setLang("fr");
  assert.equal(E.build("sms", sms).label, "SMS à 5512345678");
  I.setLang("de");
  assert.equal(E.build("sms", sms).label, "SMS an 5512345678");
  I.setLang("es");
  assert.equal(E.build("sms", sms).label, "SMS a 5512345678");
});

test("un texto traducido a otro idioma se reconoce para volver al español", () => {
  // Así funciona el cambio de idioma en la página: el texto en pantalla se busca en el mapa inverso.
  assert.equal(I.REV["Bibliothèque"], "Biblioteca");
  assert.equal(I.REV["Bibliothek"], "Biblioteca");
  assert.equal(I.REV["Library"], "Biblioteca");
});

test("las banderas existen para los cuatro idiomas", () => {
  for (const l of I.LANGS) {
    assert.ok(I.FLAGS[l.flag], `falta la bandera ${l.flag}`);
    assert.ok(I.FLAGS[l.flag].startsWith("<svg"), l.flag);
  }
  assert.equal(I.LANGS.find((l) => l.code === "es").flag, "mx");
});
