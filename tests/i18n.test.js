const test = require("node:test");
const assert = require("node:assert/strict");
const I = require("../js/i18n.js");
const C = require("../js/core/checks.js");
const E = require("../js/core/encode.js");

// Todos los idiomas con diccionario (el español usa la clave como texto).
const LANGS = I.LANGS.map((l) => l.code).filter((c) => c !== "es");
const placeholders = (s) => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort();
const SPANISH_KEYS = Object.keys(I.DICT.en);

test("t: devuelve el español por defecto y rellena los marcadores", () => {
  I.setLang("es");
  assert.equal(I.t("Estilo {0} aplicado", 2), "Estilo 2 aplicado");
  assert.equal(I.t("Biblioteca"), "Biblioteca");
});

test("t: cada idioma usa su diccionario y conserva los marcadores", () => {
  const expected = {
    en: ["Style 2 applied", "Library"],
    fr: ["Style 2 appliqué", "Bibliothèque"],
    de: ["Stil 2 angewendet", "Bibliothek"],
    pt: ["Estilo 2 aplicado", "Biblioteca"],
    zh: ["已应用样式 2", "资料库"],
    hi: ["शैली 2 लागू की गई", "लाइब्रेरी"],
    ar: ["تم تطبيق النمط 2", "المكتبة"],
    ru: ["Стиль 2 применён", "Библиотека"],
    ja: ["スタイル 2 を適用しました", "ライブラリ"],
    "zh-TW": ["已套用樣式 2", "資料庫"],
    ko: ["스타일 2 적용됨", "라이브러리"],
    it: ["Stile 2 applicato", "Libreria"],
    id: ["Gaya 2 diterapkan", "Pustaka"],
    bn: ["স্টাইল 2 প্রয়োগ করা হয়েছে", "লাইব্রেরি"],
    ur: ["اسٹائل 2 لاگو ہو گیا", "لائبریری"]
  };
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
    assert.equal(I.t("Clave que no existe {0}", 1), "Clave que no existe 1", code);
  }
  I.setLang("es");
});

test("los idiomas del menú están en el orden acordado: Office primero, luego los más hablados", () => {
  assert.deepEqual(I.LANGS.map((l) => l.code), ["en", "es", "fr", "de", "pt", "zh", "hi", "ar", "ru", "ja", "zh-TW", "ko", "it", "id", "bn", "ur"]);
});

test("cada código de idioma es único y tiene etiqueta, nombre y configuración regional", () => {
  const codes = I.LANGS.map((l) => l.code);
  assert.equal(new Set(codes).size, codes.length);
  for (const l of I.LANGS) {
    assert.match(l.label, /^[A-Z]{2}$/, l.code);
    assert.ok(l.name.trim().length > 0, l.code);
    assert.match(l.locale, /^[a-z]{2}-[A-Z]{2}$/, l.code);
  }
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
  assert.equal(I.REV["Biblioteca"] === undefined, true);
  assert.equal(I.REV["المكتبة"], "Biblioteca");
  assert.equal(I.REV["ライブラリ"], "Biblioteca");
});

test("las banderas existen para los diez idiomas", () => {
  for (const l of I.LANGS) {
    assert.ok(I.FLAGS[l.flag], `falta la bandera ${l.flag}`);
    assert.ok(I.FLAGS[l.flag].startsWith("<svg"), l.flag);
  }
  assert.equal(I.LANGS.find((l) => l.code === "es").flag, "mx");
  assert.equal(I.LANGS.find((l) => l.code === "pt").flag, "br");
});

test("el árabe y el urdu se escriben de derecha a izquierda y los demás de izquierda a derecha", () => {
  assert.equal(I.isRtl("ar"), true);
  assert.equal(I.isRtl("ur"), true);
  for (const code of ["es", "en", "fr", "de", "pt", "zh", "hi", "ru", "ja", "zh-TW", "ko", "it", "id", "bn"]) {
    assert.equal(I.isRtl(code), false, code);
  }
});

test("las fechas usan la configuración regional del idioma activo", () => {
  I.setLang("pt");
  assert.equal(I.locale(), "pt-BR");
  I.setLang("ja");
  assert.equal(I.locale(), "ja-JP");
  I.setLang("es");
  assert.equal(I.locale(), "es-MX");
});

test("el idioma del navegador se asigna al idioma de la app", () => {
  assert.equal(I.matchTag("pt-BR"), "pt");
  assert.equal(I.matchTag("de-AT"), "de");
  assert.equal(I.matchTag("zh-CN"), "zh");
  assert.equal(I.matchTag("zh-Hans-CN"), "zh");
  assert.equal(I.matchTag("zh-TW"), "zh-TW");
  assert.equal(I.matchTag("zh-HK"), "zh-TW");
  assert.equal(I.matchTag("zh-Hant"), "zh-TW");
  assert.equal(I.matchTag("ur-PK"), "ur");
  assert.equal(I.matchTag("EN-us"), "en");
  assert.equal(I.matchTag("sv-SE"), null);
  assert.equal(I.matchTag(""), null);
});

// ---------- ningún texto de la interfaz se queda sin traducir ----------
// Recorre index.html y el JavaScript de la interfaz y comprueba que cada texto en español visible sea una
// clave de los diccionarios (si no, se mostraría en español en los otros quince idiomas).
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "..");
// Nombres propios, marcas y formatos que se escriben igual en todos los idiomas.
const SAME_EVERYWHERE = new Set(["QR Studio", "Bricolage", "Inter", "DM Serif Display", "Space Mono", "Caveat", "Archivo Black",
  "Instagram", "Facebook", "X (Twitter)", "TikTok", "YouTube", "LinkedIn", "Telegram", "GitHub", "Threads", "Bitcoin", "Litecoin", "Ethereum", "WhatsApp", "WhatsApp +", "@tunegocio", "https://tunegocio.com/mesa-1",
  // Códigos internos de error que nunca se muestran.
  "formato", "overflow", "fuente"]);
const isUiText = (s) => /[a-záéíóúñ]{3,}/.test(s) && !SAME_EVERYWHERE.has(s);

function uiStrings() {
  const out = new Map(); // texto -> dónde
  const add = (s, where) => { s = s.trim(); if (s && !/^https?:\/\//.test(s) && isUiText(s) && !SAME_EVERYWHERE.has(s)) out.set(s, where); };
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
  const body = html.slice(html.indexOf("<body"));
  for (const m of body.matchAll(/>([^<>]+)</g)) add(m[1].replace(/&nbsp;/g, " ").replace(/&amp;/g, "&"), "index.html");
  for (const m of body.matchAll(/\s(?:placeholder|title|aria-label|alt|data-label)="([^"]+)"/g)) add(m[1].replace(/&#10;/g, "\n"), "index.html");
  const files = ["js/app.js", "js/extras.js", "js/render.js", "js/gradient-editor.js", "js/logo.js", "js/fonts.js", "js/colorpicker.js",
    "js/core/encode.js", "js/core/checks.js", "js/core/batch.js", "js/core/framelines.js"];
  const PATTERNS = [
    /\b(?:tr|i18n\.t)\("((?:[^"\\]|\\.)+)"/g,
    /\b(?:title|detail|label|help|placeholder|hint|message)\s*:\s*"((?:[^"\\]|\\.)+)"/g,
    /\.textContent\s*=\s*"((?:[^"\\]|\\.)+)"/g,
    /\btoast\("((?:[^"\\]|\\.)+)"/g,
    /setAttribute\("(?:aria-label|title|alt)",\s*"((?:[^"\\]|\\.)+)"/g,
    /new Error\("((?:[^"\\]|\\.)+)"/g
  ];
  for (const f of files) {
    const src = fs.readFileSync(path.join(ROOT, f), "utf8");
    for (const re of PATTERNS) for (const m of src.matchAll(re)) add(JSON.parse('"' + m[1] + '"'), f);
    // Lo que pasa por tr() siempre debe ser una clave, aunque sea corto.
    for (const m of src.matchAll(/\b(?:tr|i18n\.t)\("((?:[^"\\]|\\.)+)"/g)) { const k = JSON.parse('"' + m[1] + '"'); if (/\p{L}/u.test(k)) out.set(k, f); }
  }
  return out;
}

test("cada texto de la interfaz tiene traducción", () => {
  const keys = new Set(Object.keys(I.DICT.en));
  const missing = [...uiStrings()].filter(([s]) => !keys.has(s));
  assert.equal(missing.length, 0, "Sin traducir (" + missing.length + "):\n" + missing.map(([s, w]) => w + ": " + s).join("\n"));
});
