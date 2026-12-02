// QR Studio — textos de los marcos que llevan varias líneas (tarjeta Wi-Fi).
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.framelines = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const clean = (s) => String(s == null ? "" : s).trim();

  // Con contenido Wi-Fi, las líneas salen del formulario; con otro contenido, del subtítulo.
  function wifiLines(doc) {
    const f = doc.frame || {};
    const title = clean(f.text) || "Wi-Fi gratis";
    if (doc.type !== "wifi") return { title, lines: [clean(f.text2)].filter(Boolean) };
    const w = (doc.content && doc.content.wifi) || {};
    const lines = [];
    if (clean(w.ssid)) lines.push("Red: " + clean(w.ssid));
    if (f.showPassword !== false && (w.enc || "WPA") !== "nopass" && w.password) lines.push("Contraseña: " + w.password);
    return { title, lines };
  }

  return { wifiLines };
});
