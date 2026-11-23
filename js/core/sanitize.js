// QR Studio — limpieza de diseños que vienen de fuera (almacenamiento, biblioteca importada).
// Todo valor se comprueba contra lo permitido; lo que no encaja vuelve al valor predeterminado.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.sanitize = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const SHAPES = ["square", "circle"];
  const DOTS = ["square", "rounded", "extra-rounded", "dots", "classy", "classy-rounded"];
  const EYES = ["square", "extra-rounded", "dot", "dots", "classy", "classy-rounded", "rounded"];
  const FILL_MODES = ["solid", "linear", "radial"];
  const BG_MODES = ["solid", "linear", "radial", "transparent"];
  const ECC = ["L", "M", "Q", "H"];
  const FRAMES = ["none", "border", "label-bottom", "label-top", "bubble", "viewfinder"];

  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  const pick = (v, list, def) => (list.includes(v) ? v : def);
  const color = (v, def) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : def);
  function num(v, min, max, def) {
    const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
    return isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
  }
  const text = (v, max, def) => (typeof v === "string" ? v.slice(0, max) : def);

  function fill(v, def, modes) {
    v = isObj(v) ? v : {};
    return { mode: pick(v.mode, modes, def.mode), c1: color(v.c1, def.c1), c2: color(v.c2, def.c2), angle: num(v.angle, 0, 360, def.angle) };
  }

  function sanitizeDoc(input, defaults, typeIds) {
    const d = isObj(input) ? input : {};
    const D = defaults;
    const st = isObj(d.style) ? d.style : {};
    const eyes = isObj(st.eyes) ? st.eyes : {};
    const logo = isObj(d.logo) ? d.logo : {};
    const frame = isObj(d.frame) ? d.frame : {};

    const content = {};
    const src = isObj(d.content) ? d.content : {};
    for (const id of typeIds) {
      const fields = isObj(src[id]) ? src[id] : isObj(D.content[id]) ? D.content[id] : null;
      if (!fields) continue;
      content[id] = {};
      for (const k of Object.keys(fields)) {
        const v = fields[k];
        if (typeof v === "string") content[id][k] = v.slice(0, 4000);
        else if (typeof v === "boolean" || (typeof v === "number" && isFinite(v))) content[id][k] = v;
      }
    }

    const bg = fill(st.bg, D.style.bg, BG_MODES);
    bg.radius = num(isObj(st.bg) ? st.bg.radius : undefined, 0, 50, D.style.bg.radius);

    const logoSrc = typeof logo.src === "string" && /^data:image\/(png|jpeg|gif|webp|svg\+xml)[;,]/i.test(logo.src) ? logo.src : "";

    return {
      type: pick(d.type, typeIds, D.type),
      content,
      style: {
        shape: pick(st.shape, SHAPES, D.style.shape),
        dots: pick(st.dots, DOTS, D.style.dots),
        eyeFrame: pick(st.eyeFrame, EYES, D.style.eyeFrame),
        eyeDot: pick(st.eyeDot, EYES, D.style.eyeDot),
        fill: fill(st.fill, D.style.fill, FILL_MODES),
        eyes: { same: typeof eyes.same === "boolean" ? eyes.same : D.style.eyes.same, frame: color(eyes.frame, D.style.eyes.frame), dot: color(eyes.dot, D.style.eyes.dot) },
        bg,
        ecc: pick(st.ecc, ECC, D.style.ecc),
        quiet: Math.round(num(st.quiet, 0, 10, D.style.quiet))
      },
      logo: {
        src: logoSrc,
        icon: logoSrc && typeof logo.icon === "string" && /^[a-z]{1,20}$/.test(logo.icon) ? logo.icon : "",
        size: num(logo.size, 0.1, 0.5, D.logo.size),
        margin: num(logo.margin, 0, 30, D.logo.margin),
        hideDots: typeof logo.hideDots === "boolean" ? logo.hideDots : D.logo.hideDots
      },
      frame: {
        type: pick(frame.type, FRAMES, D.frame.type),
        text: text(frame.text, 28, D.frame.text),
        color: color(frame.color, D.frame.color),
        textColor: color(frame.textColor, D.frame.textColor)
      }
    };
  }

  return { sanitizeDoc };
});
