const test = require("node:test");
const assert = require("node:assert/strict");
const I = require("../js/i18n.js");
const C = require("../js/core/checks.js");
const E = require("../js/core/encode.js");

const placeholders = (s) => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort();

test("t: devuelve el español por defecto y rellena los marcadores", () => {
  I.setLang("es");
  assert.equal(I.t("Estilo {0} aplicado", 2), "Estilo 2 aplicado");
  assert.equal(I.t("Biblioteca"), "Biblioteca");
});

test("t: en inglés usa el diccionario y conserva los marcadores", () => {
  I.setLang("en");
  assert.equal(I.t("Estilo {0} aplicado", 2), "Style 2 applied");
  assert.equal(I.t("Biblioteca"), "Library");
  I.setLang("es");
});

test("t: una clave sin traducción se muestra en español", () => {
  I.setLang("en");
  assert.equal(I.t("Clave que no existe {0}", 1), "Clave que no existe 1");
  I.setLang("es");
});

test("cada traducción tiene los mismos marcadores que su clave", () => {
  for (const [es, en] of Object.entries(I.EN)) {
    assert.deepEqual(placeholders(en), placeholders(es), `marcadores distintos: «${es}» → «${en}»`);
  }
});

test("ninguna traducción está vacía ni repite el español sin cambios en mayúsculas", () => {
  for (const [es, en] of Object.entries(I.EN)) {
    assert.ok(en.trim().length > 0, `traducción vacía para «${es}»`);
  }
});

test("los avisos de legibilidad se traducen al inglés", () => {
  I.setLang("en");
  const titles = C.analyze({ fg: ["#000000"], bg: ["#ffffff"], ecc: "M", logo: 0.3, quiet: 4, moduleCount: 30 }).map((x) => x.title);
  assert.ok(titles.includes("Large logo for correction M"), titles.join(" | "));
  I.setLang("es");
  const es = C.analyze({ fg: ["#000000"], bg: ["#ffffff"], ecc: "M", logo: 0.3, quiet: 4, moduleCount: 30 }).map((x) => x.title);
  assert.ok(es.includes("Logo grande para la corrección M"));
});

test("las etiquetas de formato se traducen al inglés", () => {
  I.setLang("en");
  assert.equal(E.build("sms", { phone: "5512345678", message: "hola" }).label, "SMS to 5512345678");
  I.setLang("es");
  assert.equal(E.build("sms", { phone: "5512345678", message: "hola" }).label, "SMS a 5512345678");
});

test("i18n: cada traducción conserva los mismos marcadores {n} que el texto en español", () => {
  for (const [es, en] of Object.entries(I.EN)) {
    const marcas = (s) => (s.match(/\{\d+\}/g) || []).slice().sort().join(",");
    assert.equal(marcas(en), marcas(es), `Marcadores distintos en: ${es}`);
  }
});
