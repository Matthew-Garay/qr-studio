// QR Studio — motor de dibujo.
// Une el código (qr-code-styling), el fondo, el marco y su texto en un único SVG.
// Ese SVG es la fuente de todo: vista previa, PNG/JPG/WebP, PDF, miniaturas y la prueba de lectura.
window.QRS = window.QRS || {};
window.QRS.render = (function () {
  "use strict";

  const CARD = 1000; // lado del fondo del código, en unidades del SVG
  const SVG_NS = "http://www.w3.org/2000/svg";

  // text: lleva texto; text2: admite subtítulo; icon: admite icono junto al texto.
  const FRAMES = {
    none: { label: "Sin marco", text: false, text2: false, icon: false },
    border: { label: "Borde", text: false, text2: false, icon: false },
    "label-bottom": { label: "Etiqueta abajo", text: true, text2: true, icon: true },
    "label-top": { label: "Etiqueta arriba", text: true, text2: true, icon: true },
    bubble: { label: "Globo", text: true, text2: false, icon: true },
    viewfinder: { label: "Visor", text: true, text2: false, icon: false },
    "wifi-card": { label: "Tarjeta Wi-Fi", text: true, text2: true, icon: true },
    sticker: { label: "Sticker", text: true, text2: false, icon: false },
    "table-tent": { label: "Tarjeta de mesa", text: true, text2: true, icon: true }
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
  // Con la silueta circular la librería redondea y desplaza la cuadrícula, así que no se escala.
  const canScale = (st) => SCALABLE_DOTS.includes(st.dots) && st.shape !== "circle";

  // Retoques sobre el SVG de la librería: color propio en cada esquina y tamaño de los módulos.
  function retouch(svgText, d, size, n) {
    const st = d.style;
    const scale = canScale(st) ? st.dotScale || 1 : 1;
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
    const spec = FRAMES[frame];
    const label = String(d.frame.text || "").trim();
    const sub = spec.text2 ? String(d.frame.text2 || "").trim() : "";
    const paths = window.QRS.icons.paths;
    const iconName = spec.icon && d.frame.icon && paths[d.frame.icon] ? d.frame.icon : "";
    const wifi = frame === "wifi-card" ? window.QRS.framelines.wifiLines(d) : null;
    const hasText = spec.text && (label.length > 0 || sub.length > 0 || !!wifi);
    const { font, fallback: fontFallback } = hasText ? await frameFont(d.frame.font) : { font: F().byId("bricolage"), fallback: false };
    const tw = (text, size) => textWidth(text, size, font.weight, font.family);
    const fitSize = (text, base, maxW) => {
      const w = tw(text, base);
      return w > maxW ? Math.max(40, (base * maxW) / w) : base;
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
    // Marcos con fondo propio: con «Sin fondo» la tarjeta del código se pinta blanca para que se lea.
    const filled = ["border", "label-bottom", "label-top", "bubble", "wifi-card", "table-tent", "sticker"].includes(frame);
    let bgFill;
    if (st.bg.mode === "transparent") bgFill = filled ? "#ffffff" : "none";
    else if (st.bg.mode === "solid") bgFill = esc(st.bg.c1);
    else { defs.push(gradientDef("qrs-bg", st.bg)); bgFill = "url(#qrs-bg)"; }

    const r = Math.max(0, Math.min(50, st.bg.radius || 0)) * 10;
    const fc = esc(d.frame.color);
    const tc = esc(d.frame.textColor);

    let W = CARD, H = CARD, cx = 0, cy = 0;
    const back = [], front = [];
    let usedText = false;

    // Icono de trazo (24×24) escalado a size, con su esquina superior izquierda en (x, y).
    const iconSvg = (name, x, y, size, color) => '<g transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") scale(" + (size / 24).toFixed(4) +
      ')" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + paths[name].replace(/currentColor/g, color) + "</g>";
    // Una línea centrada en mx; con icono, el icono va a la izquierda, a la altura de la letra.
    const line = (text, mx, baseline, size, color, icon) => {
      usedText = true;
      const iconSize = icon ? size * 0.95 : 0, gap = icon ? size * 0.3 : 0;
      const x0 = mx - (tw(text, size) + iconSize + gap) / 2;
      let out = icon ? iconSvg(icon, x0, baseline - size * 0.36 - iconSize / 2, iconSize, color) : "";
      out += '<text x="' + (icon ? x0 + iconSize + gap : mx).toFixed(1) + '" y="' + baseline.toFixed(1) + '" text-anchor="' + (icon ? "start" : "middle") +
        "\" font-family=\"'" + font.family + "', sans-serif\" font-weight=\"" + font.weight + '" font-size="' + size.toFixed(1) + '" letter-spacing="1" fill="' + color + '">' + esc(text) + "</text>";
      return out;
    };
    // Título (con icono opcional) y subtítulo más pequeño debajo, centrados en la caja.
    const titleBlock = (box, base, color) => {
      const maxW = box.w - 160;
      const fs = fitSize(label, base, maxW - (iconName ? base * 1.25 : 0));
      const mx = box.x + box.w / 2;
      if (!sub) return label ? line(label, mx, box.y + box.h / 2 + fs * 0.34, fs, color, iconName) : "";
      if (!label) { const ss = fitSize(sub, base * 0.6, maxW); return line(sub, mx, box.y + box.h / 2 + ss * 0.34, ss, color, iconName); }
      const ss = fitSize(sub, fs * 0.6, maxW);
      const top = box.y + (box.h - (fs * 0.74 + fs * 0.34 + ss * 0.74)) / 2;
      return line(label, mx, top + fs * 0.74, fs, color, iconName) + line(sub, mx, top + fs * 1.08 + ss * 0.74, ss, color, "");
    };

    const T = 40; // grosor del marco
    const outerR = Math.max(r + T, 36);

    if (frame === "border") {
      W = H = CARD + 2 * T; cx = cy = T;
      back.push('<rect width="' + W + '" height="' + H + '" rx="' + outerR + '" fill="' + fc + '"/>');
    } else if (frame === "label-bottom" || frame === "label-top") {
      const LABEL = sub && label ? 300 : 220;
      W = CARD + 2 * T; H = CARD + T + LABEL; cx = T;
      cy = frame === "label-top" ? LABEL : T;
      back.push('<rect width="' + W + '" height="' + H + '" rx="' + outerR + '" fill="' + fc + '"/>');
      front.push(titleBlock({ x: 0, y: frame === "label-top" ? T / 2 : CARD + T, w: W, h: LABEL - T / 2 }, 116, tc));
    } else if (frame === "bubble") {
      W = CARD + 2 * T; cx = cy = T;
      back.push('<rect width="' + W + '" height="' + (CARD + 2 * T) + '" rx="' + outerR + '" fill="' + fc + '"/>');
      const pillY = CARD + 2 * T + 64, pillH = 190;
      H = pillY + pillH;
      if (label) {
        const iconW = iconName ? 120 * 1.25 : 0;
        const fs = fitSize(label, 120, W - 220 - iconW);
        const pw = Math.min(W, Math.max(520, tw(label, fs) + (iconName ? fs * 1.25 : 0) + 170));
        const px = (W - pw) / 2, mid = W / 2;
        back.push('<path d="M' + (mid - 46) + " " + (pillY + 2) + " L" + mid + " " + (pillY - 52) + " L" + (mid + 46) + " " + (pillY + 2) + ' Z" fill="' + fc + '"/>');
        back.push('<rect x="' + px + '" y="' + pillY + '" width="' + pw + '" height="' + pillH + '" rx="' + pillH / 2 + '" fill="' + fc + '"/>');
        front.push(line(label, mid, pillY + pillH / 2 + fs * 0.34, fs, tc, iconName));
      } else H = CARD + 2 * T;
    } else if (frame === "viewfinder") {
      const pad = 80, gap = 34, len = 190, sw = 26;
      W = CARD + 2 * pad; cx = cy = pad;
      const a = pad - gap, b = pad + CARD + gap;
      const corner = (x, y, dx, dy) => '<path d="M' + x + " " + (y + dy * len) + " V" + (y + dy * 24) + " Q" + x + " " + y + " " + (x + dx * 24) + " " + y + " H" + (x + dx * len) + '"/>';
      front.push('<g fill="none" stroke="' + fc + '" stroke-width="' + sw + '" stroke-linecap="round">' +
        corner(a, a, 1, 1) + corner(b, a, -1, 1) + corner(a, b, 1, -1) + corner(b, b, -1, -1) + "</g>");
      H = label ? CARD + pad + 250 : CARD + 2 * pad;
      if (label) { const fs = fitSize(label, 124, W - 160); front.push(line(label, W / 2, CARD + pad + 140 + fs * 0.34, fs, fc, "")); }
    } else if (frame === "wifi-card") {
      // Tarjeta vertical: cabecera con icono y título, el código y debajo la red y la contraseña.
      const head = 230, lineH = 104, lines = wifi.lines;
      W = CARD + 2 * T; cx = T; cy = head;
      H = head + CARD + (lines.length ? 36 + lines.length * lineH + 34 : T);
      back.push('<rect width="' + W + '" height="' + H + '" rx="' + outerR + '" fill="' + fc + '"/>');
      const fs = fitSize(wifi.title, 112, W - 160 - 140);
      front.push(line(wifi.title, W / 2, head / 2 + fs * 0.34 + 4, fs, tc, iconName || "wifi"));
      lines.forEach((t, i) => {
        const ls = fitSize(t, 76, W - 160);
        front.push(line(t, W / 2, head + CARD + 36 + i * lineH + lineH / 2 + ls * 0.34, ls, tc, ""));
      });
    } else if (frame === "sticker") {
      // Pegatina troquelada: contorno blanco grueso con un trazo fino de color por fuera.
      const pad = 60, labelH = label ? 200 : 0;
      W = CARD + 2 * pad; H = CARD + 2 * pad + labelH; cx = cy = pad;
      back.push('<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="' + Math.max(r + pad, 60) + '" fill="#FFFFFF" stroke="' + fc + '" stroke-width="8"/>');
      if (label) { const fs = fitSize(label, 112, W - 200); front.push(line(label, W / 2, CARD + pad + labelH / 2 + fs * 0.34 - 6, fs, fc, "")); }
    } else if (frame === "table-tent") {
      // Tarjeta de mesa: título arriba, el código y un subtítulo abajo.
      const side = 120, head = 360;
      W = CARD + 2 * side; H = head + CARD + 370; cx = side; cy = head;
      back.push('<rect width="' + W + '" height="' + H + '" rx="60" fill="' + fc + '"/>');
      if (label) { const fs = fitSize(label, 128, W - 200 - (iconName ? 160 : 0)); front.push(line(label, W / 2, head / 2 + fs * 0.34 + 10, fs, tc, iconName)); }
      if (sub) { const ss = fitSize(sub, 84, W - 200); front.push(line(sub, W / 2, head + CARD + 150 + ss * 0.34, ss, tc, "")); }
    }

    if (usedText) {
      // Solo se incrusta la fuente usada, para que el SVG se vea igual en cualquier equipo.
      const b64 = await F().base64(font.id);
      defs.push("<style>@font-face{font-family:'" + font.family + "';src:url(data:font/woff2;base64," + b64 + ") format('woff2');font-weight:" + (font.range || font.weight) + ";}</style>");
    }

    let card = bgFill === "none" ? "" : '<rect x="' + cx + '" y="' + cy + '" width="' + CARD + '" height="' + CARD + '" rx="' + r + '" fill="' + bgFill + '"/>';
    // Imagen de fondo: encima del color (que hace de velo), recortada a la tarjeta, debajo del código.
    const bgImg = st.bg.image;
    if (card && bgImg && bgImg.src && /^data:image\//.test(bgImg.src)) {
      defs.push('<clipPath id="qrs-bgclip"><rect x="' + cx + '" y="' + cy + '" width="' + CARD + '" height="' + CARD + '" rx="' + r + '"/></clipPath>');
      card += '<image href="' + esc(bgImg.src) + '" xlink:href="' + esc(bgImg.src) + '" x="' + cx + '" y="' + cy + '" width="' + CARD + '" height="' + CARD +
        '" preserveAspectRatio="xMidYMid slice" opacity="' + Number(bgImg.opacity) + '" clip-path="url(#qrs-bgclip)"/>';
    }
    if (card) card = '<g id="qrs-card">' + card + "</g>";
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

  return { SCALABLE_DOTS, canScale, compose, rasterize, canvasToBlob, verify, decodeImage, loadImage, tile, svgDataUrl, ensureFont, textWidth, FRAMES, CARD };
})();
