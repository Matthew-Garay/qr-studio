// Exporta e importa las traducciones de la interfaz en CSV, para que las revisen personas hablantes nativas.
//   node scripts/traducciones.js > traducciones.csv            exporta (una fila por texto, una columna por idioma)
//   node scripts/traducciones.js --importar traducciones.csv   escribe js/i18n/<idioma>.js con los cambios
// El CSV usa la columna «clave» (el texto en español) y una columna por código de idioma.
// La importación no acepta claves nuevas ni marcadores {n} cambiados: así no se rompe la interfaz.
const fs = require("fs");
const path = require("path");

const DIR = path.resolve(__dirname, "..", "js", "i18n");
const I = require("../js/i18n.js");
const CODES = I.LANGS.map((l) => l.code).filter((c) => c !== "es");
const KEYS = Object.keys(I.DICT.en);

function csvCell(v) {
  const s = String(v == null ? "" : v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

// Lector CSV mínimo (RFC 4180): comillas dobles, saltos dentro de comillas y «""» como comilla escapada.
function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", i = 0, q = false;
  while (i < text.length) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i += 2; continue; }
      if (c === '"') { q = false; i++; continue; }
      cell += c; i++; continue;
    }
    if (c === '"') { q = true; i++; continue; }
    if (c === ",") { row.push(cell); cell = ""; i++; continue; }
    if (c === "\r") { i++; continue; }
    if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; i++; continue; }
    cell += c; i++;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== "");
}

function marks(s) { return (String(s).match(/\{\d+\}/g) || []).slice().sort().join(","); }

function exportar() {
  const head = ["clave"].concat(CODES);
  const lines = [head.map(csvCell).join(",")];
  for (const key of KEYS) {
    lines.push([key].concat(CODES.map((c) => I.DICT[c][key])).map(csvCell).join(","));
  }
  process.stdout.write(lines.join("\n") + "\n");
}

function importar(file) {
  const rows = parseCsv(fs.readFileSync(file, "utf8").replace(/^﻿/, ""));
  const head = rows.shift();
  if (head[0] !== "clave") throw new Error("La primera columna debe ser «clave».");
  const cols = head.slice(1);
  for (const c of cols) if (CODES.indexOf(c) === -1) throw new Error("Idioma desconocido en el CSV: " + c);
  const errors = [];
  const values = {};
  for (const c of cols) values[c] = Object.assign({}, I.DICT[c]);
  for (const r of rows) {
    const key = r[0];
    if (KEYS.indexOf(key) === -1) { errors.push("clave desconocida: «" + key + "»"); continue; }
    cols.forEach((c, j) => {
      const v = r[j + 1];
      if (v === undefined || v === "") { errors.push(c + ": vacía «" + key + "»"); return; }
      if (marks(v) !== marks(key)) { errors.push(c + ": marcadores {n} distintos en «" + key + "»"); return; }
      values[c][key] = v;
    });
  }
  if (errors.length) {
    console.error(errors.slice(0, 20).join("\n"));
    throw new Error(errors.length + " errores; no se escribió nada.");
  }
  for (const c of cols) {
    const body = KEYS.map((k) => "    " + JSON.stringify(k) + ": " + JSON.stringify(values[c][k])).join(",\n");
    const name = I.LANGS.find((l) => l.code === c).name;
    const access = /^[a-z]+$/.test(c) ? "." + c : "[" + JSON.stringify(c) + "]";
    const js = "// QR Studio — diccionario de " + name + " (" + c + "). Clave: texto en español. Generado con scripts/traducciones.js.\n" +
      "(function (root, factory) {\n" +
      "  const d = factory();\n" +
      "  if (typeof module === \"object\" && module.exports) module.exports = d;\n" +
      "  else { root.QRS = root.QRS || {}; root.QRS.i18nDict = root.QRS.i18nDict || {}; root.QRS.i18nDict" + access + " = d; }\n" +
      "})(typeof self !== \"undefined\" ? self : this, function () {\n  \"use strict\";\n  return {\n" + body + "\n  };\n});\n";
    fs.writeFileSync(path.join(DIR, c + ".js"), js);
  }
  console.log("Importados " + rows.length + " textos en " + cols.length + " idiomas: " + cols.join(", "));
}

const args = process.argv.slice(2);
if (args[0] === "--importar") importar(args[1]);
else exportar();
