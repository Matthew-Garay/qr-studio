// QR Studio — lectura de listas y CSV para generar códigos en lote.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.batch = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Separa una línea CSV respetando comillas ("a, b" y "" como comilla escapada).
  function splitCsvLine(line, sep) {
    const out = [];
    let cur = "", quoted = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (quoted) {
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cur += ch;
      } else if (ch === '"' && cur.trim() === "") { quoted = true; cur = ""; }
      else if (ch === sep) { out.push(cur); cur = ""; }
      else cur += ch;
    }
    out.push(cur);
    return out.map((s) => s.trim());
  }

  function detectSeparator(lines) {
    const sample = lines.slice(0, 5).join("\n");
    const count = (c) => sample.split(c).length - 1;
    if (count("\t")) return "\t";
    return count(";") > count(",") ? ";" : ",";
  }

  const HEADER_RE = /^(nombre|name|archivo|file)$/i;

  function parseBatch(text, { namesInFirstColumn = false } = {}) {
    const lines = String(text || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const pad = (i) => "codigo-" + String(i).padStart(3, "0");
    if (!namesInFirstColumn) return lines.map((data, i) => ({ name: pad(i + 1), data }));

    const sep = detectSeparator(lines);
    const rows = lines.map((l) => splitCsvLine(l, sep));
    if (rows.length && HEADER_RE.test(rows[0][0])) rows.shift();
    return rows
      .filter((r) => r.length >= 2 && r.slice(1).join(sep).trim())
      .map((r, i) => ({ name: r[0] || pad(i + 1), data: r.slice(1).join(sep) }));
  }

  function safeName(name, used) {
    let base = String(name || "codigo").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim().slice(0, 80) || "codigo";
    let candidate = base, n = 2;
    while (used && used.has(candidate.toLowerCase())) candidate = base + "-" + n++;
    if (used) used.add(candidate.toLowerCase());
    return candidate;
  }

  // ---------- CSV con columnas ----------
  // Lee un CSV completo: BOM, separador , ; o tabulador, comillas con comas, «""» y saltos de línea dentro.
  function parseCsv(text) {
    const src = String(text || "").replace(/^﻿/, "");
    const firstLine = src.split(/\r?\n/).find((l) => l.trim()) || "";
    const outside = firstLine.replace(/"[^"]*"/g, "");
    const count = (c) => outside.split(c).length - 1;
    const sep = count("\t") ? "\t" : count(";") > count(",") ? ";" : ",";
    const rows = [];
    let row = [], cur = "", quoted = false;
    const endRow = () => { row.push(cur); cur = ""; if (row.some((c) => c.trim() !== "")) rows.push(row.map((c) => c.trim())); row = []; };
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (quoted) {
        if (ch === '"' && src[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') quoted = false;
        else cur += ch;
      } else if (ch === '"' && cur.trim() === "") { quoted = true; cur = ""; }
      else if (ch === sep) { row.push(cur); cur = ""; }
      else if (ch === "\n") endRow();
      else if (ch !== "\r") cur += ch;
    }
    if (cur !== "" || row.length) endRow();
    return rows;
  }

  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  // Columnas que no son campos del contenido.
  const SPECIAL = {
    _name: ["nombre del archivo", "nombre de archivo", "archivo", "file", "filename", "name"],
    _frameText: ["texto del marco", "marco", "texto marco", "frame"],
    _frameText2: ["subtitulo", "subtitulo del marco"]
  };

  function autoMap(headers, fields) {
    return headers.map((h) => {
      const n = norm(h);
      const f = fields.find((x) => norm(x.key) === n || norm(x.label) === n);
      if (f) return f.key;
      for (const [k, list] of Object.entries(SPECIAL)) if (list.includes(n)) return k;
      return null;
    });
  }

  const YES = ["si", "yes", "true", "1", "x", "verdadero"];
  // Convierte el texto de una celda al valor del campo (casillas y listas por su texto).
  function cellValue(v, field) {
    if (field.type === "checkbox") return YES.includes(norm(v));
    if (field.type === "select") {
      const opt = field.options.find(([val, label]) => norm(val) === norm(v) || norm(label) === norm(v));
      return opt ? opt[0] : v;
    }
    return v;
  }

  function buildRows(rows, mapping, type, encode) {
    const t = encode.TYPES[type];
    const ok = [], errors = [];
    rows.forEach((r, i) => {
      const fields = {};
      let name = "", frameText = "", frameText2 = "";
      mapping.forEach((key, j) => {
        const v = r[j] == null ? "" : String(r[j]);
        if (!key) return;
        if (key === "_name") name = v.trim();
        else if (key === "_frameText") frameText = v.trim();
        else if (key === "_frameText2") frameText2 = v.trim();
        else { const f = t.fields.find((x) => x.key === key); if (f) fields[key] = cellValue(v, f); }
      });
      const b = encode.build(type, fields);
      if (!b.valid) { errors.push({ row: i + 1, message: Object.values(b.errors)[0] || "Faltan datos." }); return; }
      ok.push({ name: name || "codigo-" + String(i + 1).padStart(3, "0"), fields, data: b.data, frameText, frameText2 });
    });
    return { ok, errors };
  }

  // Ejemplos que pasan la validación de cada tipo de campo.
  const SAMPLE_BY_KEY = { ssid: "Mi red", password: "clave1234", address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", handle: "@tunegocio", lat: "19.4326", lng: "-99.1332", title: "Inauguración" };
  const SAMPLE_BY_TYPE = { url: "https://tunegocio.com/menu", email: "hola@tunegocio.com", tel: "+52 55 1234 5678", "datetime-local": "2026-12-31T20:00", number: "1" };
  const csvCell = (v) => (/[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);

  function templateCsv(type, encode) {
    const t = encode.TYPES[type];
    const fields = t.fields.filter((f) => !f.showIf || f.showIf(Object.assign({}, t.defaults)));
    const allFields = t.fields;
    const head = allFields.map((f) => f.label).concat("Nombre del archivo", "Texto del marco");
    const sample = allFields.map((f) => {
      if (!fields.includes(f) && f.type !== "password") return "";
      if (f.type === "select") return f.options[0][1];
      if (f.type === "checkbox") return "no";
      if (f.type === "textarea") return f.required ? "Ejemplo" : "";
      return SAMPLE_BY_KEY[f.key] || SAMPLE_BY_TYPE[f.type] || "Ejemplo";
    }).concat("codigo-001", "Escanéame");
    return "﻿" + head.map(csvCell).join(";") + "\n" + sample.map(csvCell).join(";") + "\n";
  }

  return { parseBatch, safeName, splitCsvLine, parseCsv, autoMap, buildRows, templateCsv };
});
