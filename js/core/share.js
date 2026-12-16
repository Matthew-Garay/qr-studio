// QR Studio — enlace del diseño: guarda el diseño en el fragmento (#) de la URL.
// El fragmento nunca se envía al servidor. Las imágenes subidas no se incluyen porque no caben en un enlace.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.share = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function toBase64Url(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function fromBase64Url(s) {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
  }

  function encodeShare(doc) {
    const d = JSON.parse(JSON.stringify(doc));
    // Solo el contenido del tipo activo, para que el enlace sea corto.
    d.content = { [d.type]: (d.content || {})[d.type] || {} };
    // Los iconos incluidos ocupan poco y viajan en el enlace; las imágenes subidas no.
    // Las imágenes subidas no caben en un enlace. Con un icono viaja solo el original (un SVG pequeño):
    // el logo compuesto (PNG con forma, placa o borde) se rehace al abrir el enlace.
    if (d.logo) { d.logo.src = ""; if (!d.logo.icon) d.logo.original = ""; }
    if (d.style && d.style.bg && d.style.bg.image) d.style.bg.image.src = "";
    return toBase64Url(JSON.stringify(d));
  }

  function decodeShare(s) {
    if (!s || typeof s !== "string" || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
    try {
      const o = JSON.parse(fromBase64Url(s));
      return o && typeof o === "object" ? o : null;
    } catch (_) { return null; }
  }

  return { encodeShare, decodeShare };
});
