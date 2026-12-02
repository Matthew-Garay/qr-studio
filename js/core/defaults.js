// QR Studio — valores iniciales: documento, preferencias de descarga y estilos listos.
// Los usan app.js, sanitize.js (como valores de reserva) y las pruebas en Node.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.defaults = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const stops = (a, b) => [{ offset: 0, color: a }, { offset: 1, color: b }];

  const DEFAULT_DOC = {
    type: "url",
    content: { url: { url: "https://github.com/Matthew-Garay" } },
    style: {
      shape: "square", dots: "rounded", eyeFrame: "extra-rounded", eyeDot: "dot",
      // c1: color del modo Liso. stops: colores de los degradados (2 a 5).
      fill: { mode: "solid", c1: "#17212B", stops: stops("#17212B", "#2B3BD6"), angle: 45 },
      eyes: {
        mode: "same", frame: "#2B3BD6", dot: "#17212B",
        corners: [{ frame: "#2B3BD6", dot: "#17212B" }, { frame: "#2B3BD6", dot: "#17212B" }, { frame: "#2B3BD6", dot: "#17212B" }]
      },
      bg: { mode: "solid", c1: "#FFFFFF", stops: stops("#FFFFFF", "#E4E8FF"), angle: 135, radius: 4, image: { src: "", opacity: 0.35 } },
      dotScale: 1,
      ecc: "M", quiet: 4
    },
    logo: {
      src: "", original: "", icon: "", size: 0.3, margin: 6, hideDots: true,
      shape: "original", plate: { on: false, color: "#FFFFFF", padding: 0.1 }, border: { width: 0, color: "#17212B" }
    },
    frame: { type: "none", text: "Escanéame", text2: "", icon: "", font: "bricolage", showPassword: true, color: "#17212B", textColor: "#FFFFFF" }
  };

  const DEFAULT_PREFS = { format: "png", size: 1024, dpi: 72, unit: "cm", physical: 5, cm: 5, bleedMm: 0, cropMarks: false, name: "" };

  const PRESETS = [
    { name: "Clásico", style: { shape: "square", dots: "square", eyeFrame: "square", eyeDot: "square", fill: { mode: "solid", c1: "#000000" }, eyes: { mode: "same" }, bg: { mode: "solid", c1: "#FFFFFF", radius: 0 } }, frame: { type: "none" } },
    { name: "Tinta", style: { shape: "square", dots: "rounded", eyeFrame: "extra-rounded", eyeDot: "dot", fill: { mode: "solid", c1: "#17212B" }, eyes: { mode: "same" }, bg: { mode: "solid", c1: "#FFFFFF", radius: 4 } }, frame: { type: "none" } },
    { name: "Puntos", style: { shape: "square", dots: "dots", eyeFrame: "extra-rounded", eyeDot: "dot", fill: { mode: "solid", c1: "#2B3BD6" }, eyes: { mode: "custom", frame: "#17212B", dot: "#2B3BD6" }, bg: { mode: "solid", c1: "#F1F3FF", radius: 8 } }, frame: { type: "none" } },
    { name: "Atardecer", style: { shape: "square", dots: "classy-rounded", eyeFrame: "extra-rounded", eyeDot: "dot", fill: { mode: "linear", c1: "#B3124F", stops: stops("#B3124F", "#D35400"), angle: 45 }, eyes: { mode: "same" }, bg: { mode: "solid", c1: "#FFF7F0", radius: 6 } }, frame: { type: "none" } },
    { name: "Bosque", style: { shape: "square", dots: "extra-rounded", eyeFrame: "dot", eyeDot: "dot", fill: { mode: "solid", c1: "#1F5135" }, eyes: { mode: "same" }, bg: { mode: "solid", c1: "#FFFFFF", radius: 3 } }, frame: { type: "label-bottom", color: "#1F5135", textColor: "#FFFFFF" } },
    { name: "Océano", style: { shape: "square", dots: "rounded", eyeFrame: "extra-rounded", eyeDot: "extra-rounded", fill: { mode: "radial", c1: "#0E6E7A", stops: stops("#0E6E7A", "#0B2F73") }, eyes: { mode: "same" }, bg: { mode: "solid", c1: "#FFFFFF", radius: 6 } }, frame: { type: "bubble", color: "#0B2F73", textColor: "#FFFFFF" } },
    { name: "Visor", style: { shape: "square", dots: "classy", eyeFrame: "square", eyeDot: "square", fill: { mode: "solid", c1: "#262626" }, eyes: { mode: "same" }, bg: { mode: "transparent", radius: 0 } }, frame: { type: "viewfinder", color: "#262626" } },
    { name: "Circular", style: { shape: "circle", dots: "dots", eyeFrame: "dot", eyeDot: "dot", fill: { mode: "linear", c1: "#4A1D96", stops: stops("#4A1D96", "#2B3BD6"), angle: 90 }, eyes: { mode: "same" }, bg: { mode: "solid", c1: "#FFFFFF", radius: 50 } }, frame: { type: "none" } }
  ];

  return { DEFAULT_DOC, DEFAULT_PREFS, PRESETS };
});
