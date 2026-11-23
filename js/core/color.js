// QR Studio — conversión y lectura de colores para el selector de color.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.color = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const round1 = (n) => Math.round(n * 10) / 10;

  function hexToRgb(hex) {
    const n = parseInt(String(hex).replace("#", ""), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function rgbToHex({ r, g, b }) {
    return "#" + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  // h 0-360, s y v 0-1
  function rgbToHsv({ r, g, b }) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    return { h, s: max ? d / max : 0, v: max };
  }
  function hsvToRgb({ h, s, v }) {
    const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255 };
  }

  // h 0-360, s y l en porcentaje, redondeados a una décima
  function rgbToHsl({ r, g, b }) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    const l = (max + min) / 2;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    const { h } = rgbToHsv({ r: r * 255, g: g * 255, b: b * 255 });
    return { h: round1(h), s: round1(s * 100), l: round1(l * 100) };
  }
  function hslToRgb({ h, s, l }) {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255 };
  }

  // Acepta #RGB, #RRGGBB (con o sin #), rgb()/rgba(), "r g b", "r,g,b" y hsl().
  function parseColor(input) {
    const s = String(input || "").trim();
    if (!s) return null;
    let m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
    if (m) {
      const h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
      return "#" + h.toUpperCase();
    }
    m = /^(?:rgba?\()?\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*(?:[,/]\s*[\d.]+%?\s*)?\)?$/i.exec(s);
    if (m) {
      const [r, g, b] = m.slice(1, 4).map(Number);
      return r > 255 || g > 255 || b > 255 ? null : rgbToHex({ r, g, b });
    }
    m = /^hsla?\(\s*([\d.]+)(?:deg)?\s*[,\s]\s*([\d.]+)%\s*[,\s]\s*([\d.]+)%\s*(?:[,/]\s*[\d.]+%?\s*)?\)$/i.exec(s);
    if (m) {
      const [h, sat, l] = m.slice(1, 4).map(Number);
      return sat > 100 || l > 100 ? null : rgbToHex(hslToRgb({ h: h % 360, s: sat, l }));
    }
    return null;
  }

  // ¿Se puede aplicar ya mientras se escribe? Solo hex de 6 cifras o rgb()/hsl() cerrados.
  // Las formas cortas (#RGB, «r g b») se aplican al pulsar Enter o salir del campo.
  function isComplete(input) {
    const s = String(input || "").trim();
    return /^#?[0-9a-f]{6}$/i.test(s) || (/^(rgb|hsl)a?\(.*\)$/i.test(s) && parseColor(s) !== null);
  }

  return { isComplete, parseColor, hexToRgb, rgbToHex, rgbToHsv, hsvToRgb, rgbToHsl, hslToRgb };
});
