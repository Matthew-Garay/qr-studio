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
    // Pegado desde una hoja de cálculo: columnas separadas por tabulación.
    if (lines.some((l) => l.includes("	"))) {
      const rows = lines.map((l) => l.split("	").map((c) => c.trim()));
      if (rows.length && HEADER_RE.test(rows[0][0])) rows.shift();
      return rows
        .map((r, i) => namesInFirstColumn
          ? { name: r[0] || pad(i + 1), data: r[1] || "" }
          : { name: pad(i + 1), data: r[0] || "" })
        .filter((x) => x.data);
    }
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

  return { parseBatch, safeName, splitCsvLine };
});
