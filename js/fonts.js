// QR Studio — fuentes del texto del marco (todas SIL OFL, subconjunto latino con acentos y ñ).
// Bricolage viene incrustada en font-data.js (funciona incluso abriendo index.html con doble clic);
// las demás se descargan del propio sitio solo cuando alguien las elige, y el service worker las guarda.
window.QRS = window.QRS || {};
window.QRS.fonts = (function () {
  "use strict";

  const LIST = [
    { id: "bricolage", family: "QRS Bricolage", label: "Bricolage", weight: 700, range: "200 800", file: null, woff: "bricolage-700.woff" },
    { id: "inter", family: "QRS Inter", label: "Inter", weight: 700, file: "inter-700.woff2", woff: "inter-700.woff" },
    { id: "dm-serif", family: "QRS DM Serif", label: "DM Serif Display", weight: 400, file: "dm-serif-400.woff2", woff: "dm-serif-400.woff" },
    { id: "space-mono", family: "QRS Space Mono", label: "Space Mono", weight: 700, file: "space-mono-700.woff2", woff: "space-mono-700.woff" },
    { id: "caveat", family: "QRS Caveat", label: "Caveat", weight: 700, uiSize: 22, file: "caveat-700.woff2", woff: "caveat-700.woff" },
    { id: "archivo-black", family: "QRS Archivo Black", label: "Archivo Black", weight: 400, file: "archivo-black-400.woff2", woff: "archivo-black-400.woff" }
  ];
  const byId = (id) => LIST.find((f) => f.id === id) || LIST[0];

  function toBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  async function fetchFont(file) {
    const res = await fetch("./fonts/" + file);
    if (!res.ok) throw new Error("fuente " + file + ": HTTP " + res.status); // solo para la consola
    return res.arrayBuffer();
  }

  const b64Cache = {}, loadCache = {}, woffCache = {};

  function base64(id) {
    const f = byId(id);
    if (!b64Cache[f.id]) {
      b64Cache[f.id] = f.file ? fetchFont(f.file).then(toBase64) : Promise.resolve(window.QRS.FONT_WOFF2);
      b64Cache[f.id].catch(() => { delete b64Cache[f.id]; });
    }
    return b64Cache[f.id];
  }

  // Registra la fuente en la página (para medir y ver el texto). Se usa la misma copia en base64
  // que se incrusta en el SVG, así lo que se ve es lo que se exporta.
  function load(id) {
    const f = byId(id);
    if (!loadCache[f.id]) {
      loadCache[f.id] = base64(f.id).then(async (b64) => {
        const face = new FontFace(f.family, "url(data:font/woff2;base64," + b64 + ")", { weight: f.range || String(f.weight) });
        await face.load();
        document.fonts.add(face);
      });
      loadCache[f.id].catch(() => { delete loadCache[f.id]; });
    }
    return loadCache[f.id];
  }

  // Versión WOFF (no WOFF2) para convertir el texto en curvas al exportar EPS.
  function woffBuffer(id) {
    const f = byId(id);
    if (!woffCache[f.id]) {
      woffCache[f.id] = fetchFont(f.woff);
      woffCache[f.id].catch(() => { delete woffCache[f.id]; });
    }
    return woffCache[f.id];
  }

  return { LIST, byId, load, base64, woffBuffer };
})();
