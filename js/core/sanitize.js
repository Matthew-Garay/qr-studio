// QR Studio — limpieza de diseños que vienen de fuera (almacenamiento, biblioteca importada, enlaces).
// Todo valor se comprueba contra lo permitido; lo que no encaja vuelve al valor predeterminado.
// También convierte los diseños de la versión 2.0 (c1/c2, eyes.same, ubicación geo:) al modelo actual.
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
  const EYE_MODES = ["same", "custom", "each"];
  const ECC = ["L", "M", "Q", "H"];
  const FRAME_IDS = ["none", "border", "label-bottom", "label-top", "bubble", "viewfinder", "wifi-card", "sticker", "table-tent"];
  const FONT_IDS = ["bricolage", "inter", "dm-serif", "space-mono", "caveat", "archivo-black"];
  const LOGO_SHAPES = ["original", "circle", "rounded"];
  const MAX_STOPS = 5;

  const isObj = (v) => v && typeof v === "object" && !Array.isArray(v);
  const pick = (v, list, def) => (list.includes(v) ? v : def);
  const color = (v, def) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : def);
  const isColor = (v) => color(v, null) !== null;
  function num(v, min, max, def) {
    const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
    return isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
  }
  const text = (v, max, def) => (typeof v === "string" ? v.slice(0, max) : def);
  const bool = (v, def) => (typeof v === "boolean" ? v : def);
  const dataImage = (v) => (typeof v === "string" && /^data:image\/(png|jpeg|gif|webp|svg\+xml)[;,]/i.test(v) ? v : "");
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // Paradas del degradado: 2 a 5, colores válidos, offset 0..1 y ordenadas.
  function stopList(v, legacy, def) {
    let list;
    if (Array.isArray(v)) {
      list = v.filter((s) => isObj(s) && isColor(s.color))
        .map((s, i, all) => ({ offset: num(s.offset, 0, 1, all.length > 1 ? i / (all.length - 1) : 0), color: color(s.color) }));
    } else if (isColor(legacy.c1) && isColor(legacy.c2)) {
      list = [{ offset: 0, color: color(legacy.c1) }, { offset: 1, color: color(legacy.c2) }];
    } else if (isColor(legacy.c1)) {
      list = [{ offset: 0, color: color(legacy.c1) }];
    } else list = [];
    list.sort((a, b) => a.offset - b.offset);
    if (list.length > MAX_STOPS) list = list.slice(0, MAX_STOPS);
    if (!list.length) return clone(def);
    if (list.length === 1) list = [{ offset: 0, color: list[0].color }, Object.assign({}, def[def.length - 1], { offset: 1 })];
    return list;
  }

  function fill(v, def, modes) {
    v = isObj(v) ? v : {};
    return { mode: pick(v.mode, modes, def.mode), c1: color(v.c1, def.c1), stops: stopList(v.stops, v, def.stops), angle: num(v.angle, 0, 360, def.angle) };
  }

  function eyesOf(v, def) {
    v = isObj(v) ? v : {};
    const mode = EYE_MODES.includes(v.mode) ? v.mode : typeof v.same === "boolean" ? (v.same ? "same" : "custom") : def.mode;
    const src = Array.isArray(v.corners) ? v.corners : [];
    const corners = def.corners.map((dc, i) => {
      const c = isObj(src[i]) ? src[i] : {};
      return { frame: color(c.frame, dc.frame), dot: color(c.dot, dc.dot) };
    });
    return { mode, frame: color(v.frame, def.frame), dot: color(v.dot, def.dot), corners };
  }

  function sanitizeDoc(input, defaults, typeIds) {
    const d = isObj(input) ? input : {};
    const D = defaults;
    const st = isObj(d.style) ? d.style : {};
    const logo = isObj(d.logo) ? d.logo : {};
    const frame = isObj(d.frame) ? d.frame : {};
    const sbg = isObj(st.bg) ? st.bg : {};
    const img = isObj(sbg.image) ? sbg.image : {};
    const plate = isObj(logo.plate) ? logo.plate : {};
    const border = isObj(logo.border) ? logo.border : {};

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
    // La 2.0 permitía abrir la ubicación con geo:, que el iPhone no entiende.
    if (content.location) delete content.location.mode;

    const bg = fill(sbg, D.style.bg, BG_MODES);
    bg.radius = num(sbg.radius, 0, 50, D.style.bg.radius);
    bg.image = { src: dataImage(img.src), opacity: num(img.opacity, 0.1, 0.7, D.style.bg.image.opacity) };

    const logoSrc = dataImage(logo.src);

    return {
      type: pick(d.type, typeIds, D.type),
      content,
      style: {
        shape: pick(st.shape, SHAPES, D.style.shape),
        dots: pick(st.dots, DOTS, D.style.dots),
        eyeFrame: pick(st.eyeFrame, EYES, D.style.eyeFrame),
        eyeDot: pick(st.eyeDot, EYES, D.style.eyeDot),
        fill: fill(st.fill, D.style.fill, FILL_MODES),
        eyes: eyesOf(st.eyes, D.style.eyes),
        bg,
        dotScale: num(st.dotScale, 0.6, 1, D.style.dotScale),
        ecc: pick(st.ecc, ECC, D.style.ecc),
        quiet: Math.round(num(st.quiet, 0, 10, D.style.quiet))
      },
      logo: {
        src: logoSrc,
        // Diseños 2.0: la imagen subida era directamente la que se dibujaba.
        original: dataImage(logo.original) || logoSrc,
        icon: (logoSrc || dataImage(logo.original)) && typeof logo.icon === "string" && /^[a-z]{1,20}$/.test(logo.icon) ? logo.icon : "",
        size: num(logo.size, 0.1, 0.5, D.logo.size),
        margin: num(logo.margin, 0, 30, D.logo.margin),
        hideDots: bool(logo.hideDots, D.logo.hideDots),
        shape: pick(logo.shape, LOGO_SHAPES, D.logo.shape),
        plate: { on: bool(plate.on, D.logo.plate.on), color: color(plate.color, D.logo.plate.color), padding: num(plate.padding, 0, 0.3, D.logo.plate.padding) },
        border: { width: num(border.width, 0, 0.1, D.logo.border.width), color: color(border.color, D.logo.border.color) }
      },
      frame: {
        type: pick(frame.type, FRAME_IDS, D.frame.type),
        text: text(frame.text, 28, D.frame.text),
        text2: text(frame.text2, 40, D.frame.text2),
        icon: typeof frame.icon === "string" && /^[a-z-]{1,20}$/.test(frame.icon) ? frame.icon : "",
        font: pick(frame.font, FONT_IDS, D.frame.font),
        showPassword: bool(frame.showPassword, D.frame.showPassword),
        color: color(frame.color, D.frame.color),
        textColor: color(frame.textColor, D.frame.textColor)
      }
    };
  }

  return { sanitizeDoc, FRAME_IDS, FONT_IDS };
});
