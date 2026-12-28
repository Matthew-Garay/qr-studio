// QR Studio — textos de los marcos que llevan varias líneas (tarjeta Wi-Fi).
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.framelines = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Traducción de los textos (ver js/i18n.js). En Node se carga con require.
  const I18N = typeof module === "object" && module.exports
    ? require("../i18n.js")
    : (typeof self !== "undefined" && self.QRS && self.QRS.i18n) || null;
  const tr = (key, ...args) => (I18N ? I18N.t(key, ...args) : key.replace(/\{(\d+)\}/g, (m, i) => (args[i] !== undefined ? args[i] : m)));

  const clean = (s) => String(s == null ? "" : s).trim();

  // Con contenido Wi-Fi, las líneas salen del formulario; con otro contenido, del subtítulo.
  function wifiLines(doc) {
    const f = doc.frame || {};
    const title = clean(f.text) || tr("Wi-Fi gratis");
    if (doc.type !== "wifi") return { title, lines: [clean(f.text2)].filter(Boolean) };
    const w = (doc.content && doc.content.wifi) || {};
    const lines = [];
    if (clean(w.ssid)) lines.push(tr("Red: {0}", clean(w.ssid)));
    if (f.showPassword !== false && (w.enc || "WPA") !== "nopass" && w.password) lines.push(tr("Contraseña: {0}", w.password));
    return { title, lines };
  }

  return { wifiLines };
});
