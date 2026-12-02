// QR Studio — motor de dibujo.
// Une el código (qr-code-styling), el fondo, el marco y su texto en un único SVG.
// Ese SVG es la fuente de todo: vista previa, PNG/JPG/WebP, PDF, miniaturas y la prueba de lectura.
window.QRS = window.QRS || {};
window.QRS.render = (function () {
  "use strict";

  const CARD = 1000; // lado del fondo del código, en unidades del SVG
  const SVG_NS = "http://www.w3.org/2000/svg";

  const FRAMES = {
    none: { label: "Sin marco", text: false },
    border: { label: "Borde", text: false },
    "label-bottom": { label: "Etiqueta abajo", text: true },
    "label-top": { label: "Etiqueta arriba", text: true },
    bubble: { label: "Globo", text: true },
    viewfinder: { label: "Visor", text: true }
  };

  // ---------- fuentes para medir y dibujar el texto del marco (js/fonts.js) ----------
  const F = () => window.QRS.fonts;
  // Fuente predeterminada (Bricolage): la usan las miniaturas de los estilos listos.
  function ensureFont() {
    return F().load("bricolage").catch((e) => console.warn("No se cargó la fuente del marco", e));
  }
  // Carga la fuente elegida; si no se puede (sin conexión y sin caché), usa la predeterminada.
  async function frameFont(id) {
    const font = F().byId(id);
    try { await F().load(font.id); return { font, fallback: false }; } catch (e) {
      console.warn("Fuente no disponible, se usa la predeterminada", e);
      await ensureFont();
      return { font: F().byId("bricolage"), fallback: font.id !== "bricolage" };
    }
  }
  let measureCtx = null;
  function textWidth(text, size, weight, family) {
    measureCtx = measureCtx || document.createElement("canvas").getContext("2d");
    measureCtx.font = weight + " " + size + "px '" + (family || "QRS Bricolage") + "', sans-serif";
    return measureCtx.measureText(text).width;
  }

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  // ---------- opciones para qr-code-styling ----------
  function paint(fill) {
    if (!fill || fill.mode === "solid") return { color: fill ? fill.c1 : "#000" };
    const stops = fill.stops.map((s) => ({ offset: s.offset, color: s.color }));
    return {
      gradient: {
        type: fill.mode === "radial" ? "radial" : "linear",
        rotation: ((fill.angle || 0) * Math.PI) / 180,
        colorStops: stops
      }
    };
  }

  function libOptions(d, data, size, withImage) {
    const st = d.style;
    const o = {
      type: "svg",
      width: size,
      height: size,
      data: window.QRS.encode.toQrBytes(data),
      margin: 0,
      shape: st.shape === "circle" ? "circle" : "square",
      qrOptions: { typeNumber: 0, mode: "Byte", errorCorrectionLevel: st.ecc },
      // roundSize:false da módulos exactos, pero la librería falla con la silueta circular.
      dotsOptions: Object.assign({ type: st.dots, roundSize: st.shape === "circle" }, paint(st.fill)),
      cornersSquareOptions: { type: st.eyeFrame },
      cornersDotOptions: { type: st.eyeDot },
      backgroundOptions: { color: "transparent" }
    };
    if (st.eyes.mode !== "same") {
      const e = st.eyes.mode === "each" ? st.eyes.corners[0] : st.eyes;
      Object.assign(o.cornersSquareOptions, { color: e.frame });
      Object.assign(o.cornersDotOptions, { color: e.dot });
    }
    if (withImage && d.logo && d.logo.src) {
      o.image = d.logo.src;
      o.imageOptions = { hideBackgroundDots: !!d.logo.hideDots, imageSize: d.logo.size, margin: d.logo.margin, crossOrigin: "anonymous", saveAsBlob: true };
    }
    return o;
  }

  // Estilos de módulo sueltos, los únicos en los que se puede cambiar el tamaño sin romper las uniones.
  const SCALABLE_DOTS = ["square", "dots"];

  // Retoques sobre el SVG de la librería: color propio en cada esquina y tamaño de los módulos.
  function retouch(svgText, d, size, n) {
    const st = d.style;
    const scale = SCALABLE_DOTS.includes(st.dots) ? st.dotScale || 1 : 1;
    if (st.eyes.mode !== "each" && scale >= 1) return svgText;
    const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
    if (scale < 1) scaleModules(doc, size / n, scale, (n - 17) / 4);
    if (st.eyes.mode !== "each") return new XMLSerializer().serializeToString(doc.documentElement);
    const { cornerIndex } = window.QRS.corners;
    doc.querySelectorAll("rect[clip-path]").forEach((r) => {
      const ref = r.getAttribute("clip-path");
      const kind = /clip-path-corners-square-color-/.test(ref) ? "frame" : /clip-path-corners-dot-color-/.test(ref) ? "dot" : null;
      if (!kind) return;
      const i = cornerIndex(Number(r.getAttribute("x")), Number(r.getAttribute("y")), size);
      r.setAttribute("fill", st.eyes.corners[i][kind]);
    });
    return new XMLSerializer().serializeToString(doc.documentElement);
  }

  // Achica cada módulo desde su centro. Solo toca piezas del tamaño de un módulo:
  // las esquinas (3 módulos o más) y los patrones de alineación quedan enteros,
  // porque los lectores se orientan con ellos.
  function scaleModules(doc, mod, s, version) {
    const clip = doc.querySelector('clipPath[id^="clip-path-dot-color"]');
    if (!clip) return;
    const { isAlignmentModule } = window.QRS.corners;
    const fits = (v) => v > 0 && v <= mod * 1.05;
    const keep = (cx, cy) => isAlignmentModule(Math.floor(cy / mod), Math.floor(cx / mod), version);
    for (const el of Array.from(clip.children)) {
      if (el.tagName === "circle") {
        const r = Number(el.getAttribute("r"));
        const cx = Number(el.getAttribute("cx")), cy = Number(el.getAttribute("cy"));
        if (fits(r * 2) && !keep(cx, cy)) el.setAttribute("r", r * s);
      } else if (el.tagName === "rect") {
        const w = Number(el.getAttribute("width")), h = Number(el.getAttribute("height"));
        if (!fits(w) || !fits(h)) continue;
        const x = Number(el.getAttribute("x")), y = Number(el.getAttribute("y"));
        if (keep(x + w / 2, y + h / 2)) continue;
        el.setAttribute("x", x + (w * (1 - s)) / 2);
        el.setAttribute("y", y + (h * (1 - s)) / 2);
        el.setAttribute("width", w * s);
        el.setAttribute("height", h * s);
      }
    }
  }

  async function libSvg(options) {
    const qr = new QRCodeStyling(options);
    const blob = await qr.getRawData("svg");
    const text = typeof blob === "string" ? blob : await blob.text();
    return { qr, text };
  }

  function moduleCountFor(d, data) {
    const probe = new QRCodeStyling(libOptions(d, data, 200, false));
    if (!probe._qr) throw new Error("overflow");
    return probe._qr.getModuleCount();
  }

  // Inserta el SVG de la librería como <svg> anidado en (x, y) con lado `size`.
  function nestSvg(svgText, x, y, size, viewSize) {
    const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
    const root = doc.documentElement;
    root.setAttribute("x", x);
    root.setAttribute("y", y);
    root.setAttribute("width", size);
    root.setAttribute("height", size);
    root.setAttribute("viewBox", "0 0 " + viewSize + " " + viewSize);
    root.setAttribute("overflow", "visible");
    return new XMLSerializer().serializeToString(root).replace(/^<\?xml[^>]*>\s*/, "");
  }

  function gradientDef(id, fill) {
    const stops = fill.stops.map((s) => '<stop offset="' + Number(s.offset) + '" stop-color="' + esc(s.color) + '"/>').join("");
    if (fill.mode === "radial") return '<radialGradient id="' + id + '" cx=".5" cy=".5" r=".72">' + stops + "</radialGradient>";
    return '<linearGradient id="' + id + '" x1="0" y1=".5" x2="1" y2=".5" gradientTransform="rotate(' + (Number(fill.angle) || 0) + ' .5 .5)">' + stops + "</linearGradient>";
  }

  // ---------- composición completa ----------
  async function compose(d, data, opts) {
    opts = opts || {};
    const st = d.style;
    const frame = FRAMES[d.frame.type] ? d.frame.type : "none";
    const hasText = FRAMES[frame].text && String(d.frame.text || "").trim().length > 0;
    const { font, fallback: fontFallback } = hasText ? await frameFont(d.frame.font) : { font: F().byId("bricolage"), fallback: false };
    const fitSize = (text, base, maxW) => {
      const w = textWidth(text, base, font.weight, font.family);
      return w > maxW ? Math.max(44, (base * maxW) / w) : base;
    };

    let n;
    try { n = moduleCountFor(d, data); } catch (e) { throw overflowError(); }
    const q = Math.max(0, st.quiet | 0);
    const qrSize = (CARD * n) / (n + 2 * q);
    const qrOffset = (CARD - qrSize) / 2;
    const libSize = Math.round(qrSize * 100) / 100;
    const { text: rawQr } = await libSvg(libOptions(d, data, libSize, !opts.noLogo));
    const qrText = retouch(rawQr, d, libSize, n);

    const defs = [];
    const filled = frame === "border" || frame === "label-bottom" || frame === "label-top" || frame === "bubble";
    let bgFill;
    if (st.bg.mode === "transparent") bgFill = filled ? "#ffffff" : "none";
    else if (st.bg.mode === "solid") bgFill = esc(st.bg.c1);
    else { defs.push(gradientDef("qrs-bg", st.bg)); bgFill = "url(#qrs-bg)"; }

    const r = Math.max(0, Math.min(50, st.bg.radius || 0)) * 10;
    const fc = esc(d.frame.color);
    const tc = esc(frame === "viewfinder" ? d.frame.color : d.frame.textColor);
    const label = String(d.frame.text || "").trim();

    let W = CARD, H = CARD, cx = 0, cy = 0;
    const back = [], front = [];
    let textBox = null; // { x, y, w, h }

    const T = 40; // grosor del marco
    const LABEL = 220;
    const outerR = Math.max(r + T, 36);

    if (frame === "border") {
      W = H = CARD + 2 * T; cx = cy = T;
      back.push('<rect width="' + W + '" height="' + H + '" rx="' + outerR + '" fill="' + fc + '"/>');
    } else if (frame === "label-bottom" || frame === "label-top") {
      W = CARD + 2 * T; H = CARD + T + LABEL; cx = T;
      cy = frame === "label-top" ? LABEL : T;
      back.push('<rect width="' + W + '" height="' + H + '" rx="' + outerR + '" fill="' + fc + '"/>');
      textBox = { x: 0, y: frame === "label-top" ? 0 : CARD + T, w: W, h: LABEL - T / 2 };
      if (frame === "label-top") textBox.y = T / 2;
    } else if (frame === "bubble") {
      W = CARD + 2 * T; cx = cy = T;
      back.push('<rect width="' + W + '" height="' + (CARD + 2 * T) + '" rx="' + outerR + '" fill="' + fc + '"/>');
      const pillY = CARD + 2 * T + 64, pillH = 190;
      H = pillY + pillH;
      if (hasText) {
        const fs = fitSize(label, 120, W - 220);
        const pw = Math.min(W, Math.max(520, textWidth(label, fs, font.weight, font.family) + 170));
        const px = (W - pw) / 2, mid = W / 2;
        back.push('<path d="M' + (mid - 46) + " " + (pillY + 2) + " L" + mid + " " + (pillY - 52) + " L" + (mid + 46) + " " + (pillY + 2) + ' Z" fill="' + fc + '"/>');
        back.push('<rect x="' + px + '" y="' + pillY + '" width="' + pw + '" height="' + pillH + '" rx="' + pillH / 2 + '" fill="' + fc + '"/>');
        textBox = { x: 0, y: pillY, w: W, h: pillH, size: fs };
      } else H = CARD + 2 * T;
    } else if (frame === "viewfinder") {
      const pad = 80, gap = 34, len = 190, sw = 26;
      W = CARD + 2 * pad; cx = cy = pad;
      const a = pad - gap, b = pad + CARD + gap;
      const corner = (x, y, dx, dy) => '<path d="M' + x + " " + (y + dy * len) + " V" + (y + dy * 24) + " Q" + x + " " + y + " " + (x + dx * 24) + " " + y + " H" + (x + dx * len) + '"/>';
      front.push('<g fill="none" stroke="' + fc + '" stroke-width="' + sw + '" stroke-linecap="round">' +
        corner(a, a, 1, 1) + corner(b, a, -1, 1) + corner(a, b, 1, -1) + corner(b, b, -1, -1) + "</g>");
      H = hasText ? CARD + pad + 250 : CARD + 2 * pad;
      if (hasText) textBox = { x: 0, y: CARD + pad + 40, w: W, h: 200 };
    }

    if (hasText && textBox) {
      const fs = textBox.size || fitSize(label, frame === "viewfinder" ? 124 : 116, textBox.w - 160);
      const baseline = textBox.y + textBox.h / 2 + fs * 0.34;
      // Solo se incrusta la fuente usada, para que el SVG se vea igual en cualquier equipo.
      const b64 = await F().base64(font.id);
      defs.push("<style>@font-face{font-family:'" + font.family + "';src:url(data:font/woff2;base64," + b64 + ") format('woff2');font-weight:" + (font.range || font.weight) + ";}</style>");
      front.push('<text x="' + (textBox.x + textBox.w / 2) + '" y="' + baseline.toFixed(1) + '" text-anchor="middle" font-family="\'' + font.family + '\', sans-serif" font-weight="' + font.weight + '" font-size="' + fs.toFixed(1) + '" letter-spacing="1" fill="' + tc + '">' + esc(label) + "</text>");
    }

    let card = bgFill === "none" ? "" : '<rect x="' + cx + '" y="' + cy + '" width="' + CARD + '" height="' + CARD + '" rx="' + r + '" fill="' + bgFill + '"/>';
    // Imagen de fondo: encima del color (que hace de velo), recortada a la tarjeta, debajo del código.
    const bgImg = st.bg.image;
    if (card && bgImg && bgImg.src && /^data:image\//.test(bgImg.src)) {
      defs.push('<clipPath id="qrs-bgclip"><rect x="' + cx + '" y="' + cy + '" width="' + CARD + '" height="' + CARD + '" rx="' + r + '"/></clipPath>');
      card += '<image href="' + esc(bgImg.src) + '" xlink:href="' + esc(bgImg.src) + '" x="' + cx + '" y="' + cy + '" width="' + CARD + '" height="' + CARD +
        '" preserveAspectRatio="xMidYMid slice" opacity="' + Number(bgImg.opacity) + '" clip-path="url(#qrs-bgclip)"/>';
    }
    const nested = nestSvg(qrText, cx + qrOffset, cy + qrOffset, qrSize, Math.round(qrSize * 100) / 100);

    const svg = '<svg xmlns="' + SVG_NS + '" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '">' +
      (defs.length ? "<defs>" + defs.join("") + "</defs>" : "") + back.join("") + card + nested + front.join("") + "</svg>";

    return { svg, width: W, height: H, moduleCount: n, version: (n - 17) / 4, fontFallback };
  }

  function overflowError() {
    const e = new Error("El contenido no cabe en un código QR. Acórtalo o baja la corrección de errores.");
    e.code = "overflow";
    return e;
  }

  // ---------- salida a imagen ----------
  function svgDataUrl(svg) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("No se pudo dibujar el código."));
      img.src = src;
    });
  }

  async function rasterize(out, width, fill) {
    const height = Math.round((width * out.height) / out.width);
    const img = await loadImage(svgDataUrl(out.svg));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(0, 0, width, height); }
    ctx.drawImage(img, 0, 0, width, height);
    return canvas;
  }

  function canvasToBlob(canvas, type, quality) {
    return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("El navegador no pudo crear la imagen."))), type, quality));
  }

  // Prueba de lectura real con jsQR sobre una imagen rasterizada del diseño.
  async function verify(out, expected) {
    if (typeof jsQR !== "function") return { ok: null };
    // jsQR es sensible a la escala con módulos de puntos; se prueba a varios tamaños,
    // como hace una cámara al acercarse o alejarse.
    const base = Math.max(480, Math.min(1400, Math.round(out.moduleCount * 7 * (out.width / CARD))));
    const img = await loadImage(svgDataUrl(out.svg));
    for (const px of [base, Math.round(base * 0.7), Math.round(base * 0.5), Math.round(base * 1.3)]) {
      const text = decodeImage(img, px, Math.round((px * out.height) / out.width));
      if (text != null) return { ok: text === expected, decoded: text, reason: text === expected ? "" : "mismatch" };
    }
    return { ok: false, reason: "unreadable" };
  }

  // Lee un código de una imagen dibujada a w×h sobre blanco. Devuelve el texto (UTF-8) o null.
  function decodeImage(img, w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h);
    const res = jsQR(data.data, w, h, { inversionAttempts: "attemptBoth" });
    if (!res) return null;
    try { return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(res.binaryData)); } catch (_) { return res.data; }
  }

  // Muestra de forma para los selectores visuales: solo la esquina superior izquierda.
  async function tile(d, data) {
    const size = 300;
    const { text } = await libSvg(libOptions(d, data, size, false));
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    const root = doc.documentElement;
    root.setAttribute("viewBox", "0 0 " + size * 0.46 + " " + size * 0.46);
    root.setAttribute("width", "100%");
    root.setAttribute("height", "100%");
    return svgDataUrl(new XMLSerializer().serializeToString(root).replace(/^<\?xml[^>]*>\s*/, ""));
  }

  return { SCALABLE_DOTS, compose, rasterize, canvasToBlob, verify, decodeImage, loadImage, tile, svgDataUrl, ensureFont, textWidth, FRAMES, CARD };
})();
