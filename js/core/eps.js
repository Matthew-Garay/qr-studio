// QR Studio — conversor del SVG final a EPS (PostScript nivel 3), el formato que piden muchas imprentas.
// Las funciones puras (rutas, degradados, imágenes, cabecera) se prueban en Node;
// fromSvg recorre el SVG en el navegador y usa esas piezas.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.eps = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------- números y matrices ----------
  function fmt(n) {
    const r = Math.round(n * 1000) / 1000;
    return String(Object.is(r, -0) ? 0 : r);
  }
  // Matriz afín [a b c d e f]: x' = a·x + c·y + e, y' = b·x + d·y + f.
  const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  function mul(A, B) {
    return [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3],
      A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
  }
  const scaleOf = (m) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));

  // ---------- rutas SVG → PostScript ----------
  const TOKEN = /([MmLlHhVvCcSsQqTtAaZz])|([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g;

  // Arco de SVG (forma por extremos) a curvas cúbicas de 90° como máximo.
  function arcToCubics(x1, y1, rx, ry, angle, large, sweep, x2, y2) {
    if (!rx || !ry) return [[x1, y1, x2, y2, x2, y2]];
    if (x1 === x2 && y1 === y2) return [];
    rx = Math.abs(rx); ry = Math.abs(ry);
    const phi = (angle * Math.PI) / 180, cos = Math.cos(phi), sin = Math.sin(phi);
    const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
    const xp = cos * dx + sin * dy, yp = -sin * dx + cos * dy;
    const lambda = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry);
    if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }
    const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp;
    const den = rx * rx * yp * yp + ry * ry * xp * xp;
    const coef = (large === sweep ? -1 : 1) * Math.sqrt(Math.max(0, num / den));
    const cxp = (coef * rx * yp) / ry, cyp = (-coef * ry * xp) / rx;
    const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
    const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    const t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry);
    let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
    if (!sweep && dt > 0) dt -= 2 * Math.PI;
    if (sweep && dt < 0) dt += 2 * Math.PI;
    const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9));
    const delta = dt / n, k = (4 / 3) * Math.tan(delta / 4);
    const map = (ux, uy) => [cx + rx * cos * ux - ry * sin * uy, cy + rx * sin * ux + ry * cos * uy];
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = t1 + i * delta, b = a + delta;
      const c1 = map(Math.cos(a) - k * Math.sin(a), Math.sin(a) + k * Math.cos(a));
      const c2 = map(Math.cos(b) + k * Math.sin(b), Math.sin(b) - k * Math.cos(b));
      const p = i === n - 1 ? [x2, y2] : map(Math.cos(b), Math.sin(b));
      out.push([c1[0], c1[1], c2[0], c2[1], p[0], p[1]]);
    }
    return out;
  }

  function pathToPs(d, m) {
    const toks = [];
    let t;
    TOKEN.lastIndex = 0;
    while ((t = TOKEN.exec(d))) toks.push(t[1] || Number(t[2]));
    const out = [];
    const P = (x, y) => apply(m, x, y).map(fmt).join(" ");
    let i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0, lcx = null, lcy = null, lqx = null, lqy = null;
    const num = () => toks[i++];
    const curve = (c1x, c1y, c2x, c2y, ex, ey) => out.push(P(c1x, c1y) + " " + P(c2x, c2y) + " " + P(ex, ey) + " curveto");
    while (i < toks.length) {
      if (typeof toks[i] === "string") cmd = toks[i++];
      else if (!cmd) { i++; continue; }
      const rel = cmd === cmd.toLowerCase() && cmd !== "z" ? true : cmd === "z";
      const C = cmd.toUpperCase();
      const ox = rel && C !== "Z" ? x : 0, oy = rel && C !== "Z" ? y : 0;
      let keepC = false, keepQ = false;
      if (C === "M") {
        x = ox + num(); y = oy + num(); sx = x; sy = y;
        out.push(P(x, y) + " moveto");
        cmd = rel ? "l" : "L"; // pares siguientes son lineto
      } else if (C === "L") { x = ox + num(); y = oy + num(); out.push(P(x, y) + " lineto"); }
      else if (C === "H") { x = ox + num(); out.push(P(x, y) + " lineto"); }
      else if (C === "V") { y = oy + num(); out.push(P(x, y) + " lineto"); }
      else if (C === "C") {
        const a = ox + num(), b = oy + num(), c = ox + num(), e = oy + num(), f = ox + num(), g = oy + num();
        curve(a, b, c, e, f, g); lcx = c; lcy = e; x = f; y = g; keepC = true;
      } else if (C === "S") {
        const a = lcx == null ? x : 2 * x - lcx, b = lcy == null ? y : 2 * y - lcy;
        const c = ox + num(), e = oy + num(), f = ox + num(), g = oy + num();
        curve(a, b, c, e, f, g); lcx = c; lcy = e; x = f; y = g; keepC = true;
      } else if (C === "Q" || C === "T") {
        let qx, qy;
        if (C === "Q") { qx = ox + num(); qy = oy + num(); }
        else { qx = lqx == null ? x : 2 * x - lqx; qy = lqy == null ? y : 2 * y - lqy; }
        const ex = ox + num(), ey = oy + num();
        curve(x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey);
        lqx = qx; lqy = qy; x = ex; y = ey; keepQ = true;
      } else if (C === "A") {
        const rx = num(), ry = num(), rot = num(), large = num(), sweep = num(), ex = ox + num(), ey = oy + num();
        for (const s of arcToCubics(x, y, rx, ry, rot, !!large, !!sweep, ex, ey)) curve(...s);
        x = ex; y = ey;
      } else if (C === "Z") { out.push("closepath"); x = sx; y = sy; cmd = ""; }
      if (!keepC) { lcx = lcy = null; }
      if (!keepQ) { lqx = lqy = null; }
    }
    return out.join(" ");
  }

  // ---------- color, degradados e imágenes ----------
  const rgb = (hex) => [1, 3, 5].map((k) => parseInt(String(hex).slice(k, k + 2), 16) || 0);
  const colorPs = (hex) => rgb(hex).map((v) => fmt(v / 255)).join(" ");

  function shading(stops, kind, g) {
    const s = stops.map((x) => ({ offset: Math.min(1, Math.max(0, Number(x.offset) || 0)), color: x.color })).sort((a, b) => a.offset - b.offset);
    if (s[0].offset > 0) s.unshift({ offset: 0, color: s[0].color });
    if (s[s.length - 1].offset < 1) s.push({ offset: 1, color: s[s.length - 1].color });
    const fn2 = (a, b) => "<< /FunctionType 2 /Domain [0 1] /C0 [" + colorPs(a) + "] /C1 [" + colorPs(b) + "] /N 1 >>";
    let fn;
    if (s.length === 2) fn = fn2(s[0].color, s[1].color);
    else {
      const parts = [];
      for (let k = 0; k < s.length - 1; k++) parts.push(fn2(s[k].color, s[k + 1].color));
      fn = "<< /FunctionType 3 /Domain [0 1] /Functions [" + parts.join(" ") + "] /Bounds [" + s.slice(1, -1).map((x) => fmt(x.offset)).join(" ") +
        "] /Encode [" + parts.map(() => "0 1").join(" ") + "] >>";
    }
    const coords = kind === "radial" ? [g.x0, g.y0, g.r0, g.x1, g.y1, g.r1] : [g.x0, g.y0, g.x1, g.y1];
    return "<< /ShadingType " + (kind === "radial" ? 3 : 2) + " /ColorSpace /DeviceRGB /Coords [" + coords.map(fmt).join(" ") + "] /Extend [true true] /Function " + fn + " >>";
  }

  // RGB en hexadecimal, con la transparencia ya mezclada sobre el color de fondo (EPS no tiene transparencia).
  function imageHex(rgba, w, h, baseHex) {
    const base = rgb(baseHex);
    const hex = (v) => (v < 16 ? "0" : "") + v.toString(16).toUpperCase();
    let line = "", out = [];
    for (let i = 0; i < w * h; i++) {
      const a = rgba[i * 4 + 3] / 255;
      for (let k = 0; k < 3; k++) line += hex(Math.round(rgba[i * 4 + k] * a + base[k] * (1 - a)));
      if (line.length >= 120) { out.push(line); line = ""; }
    }
    if (line) out.push(line);
    return out.join("\n");
  }

  function wrap(body, wPt, hPt, title) {
    return "%!PS-Adobe-3.0 EPSF-3.0\n" +
      "%%BoundingBox: 0 0 " + Math.ceil(wPt) + " " + Math.ceil(hPt) + "\n" +
      "%%HiResBoundingBox: 0 0 " + fmt(wPt) + " " + fmt(hPt) + "\n" +
      "%%Title: " + String(title || "QR").replace(/[\r\n]+/g, " ") + "\n" +
      "%%Creator: QR Studio\n" +
      "%%LanguageLevel: 3\n" +
      "%%Pages: 1\n" +
      "%%EndComments\n" +
      body + "\n" +
      "showpage\n%%EOF\n";
  }

  // ---------- SVG → EPS (navegador) ----------
  function parseTransform(str) {
    let m = [1, 0, 0, 1, 0, 0];
    const re = /(matrix|translate|scale|rotate)\s*\(([^)]*)\)/g;
    let t;
    while ((t = re.exec(str || ""))) {
      const v = (t[2].match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || []).map(Number);
      let T;
      if (t[1] === "matrix") T = v.slice(0, 6);
      else if (t[1] === "translate") T = [1, 0, 0, 1, v[0] || 0, v[1] || 0];
      else if (t[1] === "scale") T = [v[0], 0, 0, v.length > 1 ? v[1] : v[0], 0, 0];
      else {
        const a = ((v[0] || 0) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
        T = [c, s, -s, c, 0, 0];
        if (v.length >= 3) T = mul(mul([1, 0, 0, 1, v[1], v[2]], T), [1, 0, 0, 1, -v[1], -v[2]]);
      }
      m = mul(m, T);
    }
    return m;
  }

  const num = (el, a, def) => { const v = parseFloat(el.getAttribute(a)); return isFinite(v) ? v : def || 0; };
  const refId = (v) => { const m = /url\(\s*['"]?#([^'")]+)['"]?\s*\)/.exec(v || ""); return m ? m[1] : null; };

  function shapePath(el) {
    const tag = el.tagName.toLowerCase();
    if (tag === "path") return el.getAttribute("d") || "";
    if (tag === "rect") {
      const x = num(el, "x"), y = num(el, "y"), w = num(el, "width"), h = num(el, "height");
      if (w <= 0 || h <= 0) return "";
      let rx = el.hasAttribute("rx") ? num(el, "rx") : num(el, "ry"), ry = el.hasAttribute("ry") ? num(el, "ry") : rx;
      rx = Math.min(Math.max(0, rx), w / 2); ry = Math.min(Math.max(0, ry), h / 2);
      if (!rx || !ry) return "M" + x + " " + y + "H" + (x + w) + "V" + (y + h) + "H" + x + "Z";
      const A = (ex, ey) => "A" + rx + " " + ry + " 0 0 1 " + ex + " " + ey;
      return "M" + (x + rx) + " " + y + "H" + (x + w - rx) + A(x + w, y + ry) + "V" + (y + h - ry) + A(x + w - rx, y + h) +
        "H" + (x + rx) + A(x, y + h - ry) + "V" + (y + ry) + A(x + rx, y) + "Z";
    }
    if (tag === "circle" || tag === "ellipse") {
      const cx = num(el, "cx"), cy = num(el, "cy");
      const rx = tag === "circle" ? num(el, "r") : num(el, "rx"), ry = tag === "circle" ? rx : num(el, "ry");
      if (rx <= 0 || ry <= 0) return "";
      return "M" + (cx + rx) + " " + cy + "A" + rx + " " + ry + " 0 1 1 " + (cx - rx) + " " + cy + "A" + rx + " " + ry + " 0 1 1 " + (cx + rx) + " " + cy + "Z";
    }
    return "";
  }

  function bbox(el) {
    const tag = el.tagName.toLowerCase();
    if (tag === "rect" || tag === "image") return { x: num(el, "x"), y: num(el, "y"), w: num(el, "width"), h: num(el, "height") };
    if (tag === "circle") { const r = num(el, "r"); return { x: num(el, "cx") - r, y: num(el, "cy") - r, w: 2 * r, h: 2 * r }; }
    return { x: 0, y: 0, w: 1, h: 1 };
  }

  function gradientPs(grad, el, m) {
    const stops = Array.from(grad.querySelectorAll("stop")).map((s) => {
      const o = String(s.getAttribute("offset") || "0");
      const style = /stop-color\s*:\s*(#[0-9a-fA-F]{6})/.exec(s.getAttribute("style") || "");
      return { offset: o.endsWith("%") ? parseFloat(o) / 100 : parseFloat(o) || 0, color: (style && style[1]) || s.getAttribute("stop-color") || "#000000" };
    });
    if (!stops.length) return "";
    const user = grad.getAttribute("gradientUnits") === "userSpaceOnUse";
    const bb = bbox(el);
    let g = user ? [1, 0, 0, 1, 0, 0] : [bb.w, 0, 0, bb.h, bb.x, bb.y];
    g = mul(g, parseTransform(grad.getAttribute("gradientTransform")));
    const full = mul(m, g);
    const kind = grad.tagName.toLowerCase() === "radialgradient" ? "radial" : "linear";
    const pct = (a, def) => { const v = String(grad.getAttribute(a) == null ? def : grad.getAttribute(a)); return v.endsWith("%") ? parseFloat(v) / 100 : parseFloat(v); };
    if (kind === "linear") {
      const [x0, y0] = apply(full, pct("x1", 0), pct("y1", 0)), [x1, y1] = apply(full, pct("x2", 1), pct("y2", 0));
      return shading(stops, "linear", { x0, y0, x1, y1 });
    }
    const cx = pct("cx", 0.5), cy = pct("cy", 0.5), r = pct("r", 0.5);
    const [x0, y0] = apply(full, pct("fx", cx), pct("fy", cy)), [x1, y1] = apply(full, cx, cy);
    return shading(stops, "radial", { x0, y0, r0: 0, x1, y1, r1: r * scaleOf(full) });
  }

  async function fromSvg(svgText, opts) {
    const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
    const root = doc.documentElement;
    const vb = (root.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number);
    const W = vb.length === 4 ? vb[2] : num(root, "width"), H = vb.length === 4 ? vb[3] : num(root, "height");
    const s = opts.widthPt / W;
    const hPt = H * s;
    const base = opts.baseColor || "#FFFFFF";
    const out = [];
    const byId = (id) => doc.getElementById(id);

    const clipPs = (id, m) => {
      const cp = byId(id);
      if (!cp) return null;
      let evenodd = cp.getAttribute("clip-rule") === "evenodd";
      const parts = [];
      for (const ch of Array.from(cp.children)) {
        if (ch.getAttribute("clip-rule") === "evenodd") evenodd = true;
        const d = shapePath(ch);
        if (d) parts.push(pathToPs(d, mul(m, parseTransform(ch.getAttribute("transform")))));
      }
      return parts.length ? "newpath " + parts.join(" ") + (evenodd ? " eoclip" : " clip") + " newpath" : "newpath 0 0 moveto clip newpath";
    };

    async function imagePs(el, m) {
      const href = el.getAttribute("href") || el.getAttributeNS("http://www.w3.org/1999/xlink", "href") || "";
      if (!/^data:image\//.test(href)) return "";
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = href; });
      const bb = bbox(el);
      const iw = img.naturalWidth || bb.w, ih = img.naturalHeight || bb.h;
      const slice = /slice/.test(el.getAttribute("preserveAspectRatio") || "");
      const k = slice ? Math.max(bb.w / iw, bb.h / ih) : Math.min(bb.w / iw, bb.h / ih);
      // Zona que se pinta: la caja entera (slice) o el rectángulo que ocupa la imagen (meet).
      const dw = slice ? bb.w : iw * k, dh = slice ? bb.h : ih * k;
      const dx = bb.x + (bb.w - dw) / 2, dy = bb.y + (bb.h - dh) / 2;
      const px = Math.max(1, Math.min(1000, Math.round(dw * s * (300 / 72))));
      const pw = px, ph = Math.max(1, Math.round((px * dh) / dw));
      const c = document.createElement("canvas");
      c.width = pw; c.height = ph;
      const ctx = c.getContext("2d");
      ctx.globalAlpha = el.hasAttribute("opacity") ? num(el, "opacity", 1) : 1;
      const sk = pw / dw;
      ctx.drawImage(img, (bb.x + (bb.w - iw * k) / 2 - dx) * sk, (bb.y + (bb.h - ih * k) / 2 - dy) * sk, iw * k * sk, ih * k * sk);
      const data = ctx.getImageData(0, 0, pw, ph).data;
      // Sin transparencia en EPS: lo transparente toma el color de fondo; con opacidad, se mezcla con él.
      const hex = imageHex(data, pw, ph, base);
      const mm = mul(m, [dw, 0, 0, dh, dx, dy]);
      return "gsave [" + mm.map(fmt).join(" ") + "] concat " + pw + " " + ph + " 8 [" + pw + " 0 0 " + ph + " 0 0] currentfile /ASCIIHexDecode filter false 3 colorimage\n" + hex + ">\ngrestore";
    }

    async function textPs(el, m, fill) {
      const fam = /['"]?([^'",]+)/.exec(el.getAttribute("font-family") || "");
      const font = await opts.getFont(fam ? fam[1].trim() : "");
      if (!font) return "";
      const size = num(el, "font-size", 16);
      const text = Array.from(el.textContent || "").filter((ch) => font.charToGlyphIndex(ch) > 0).join("");
      if (!text.trim()) return "";
      const w = font.getAdvanceWidth(text, size);
      const anchor = el.getAttribute("text-anchor");
      const x = num(el, "x") - (anchor === "middle" ? w / 2 : anchor === "end" ? w : 0);
      const d = font.getPath(text, x, num(el, "y"), size).toPathData(3);
      return d ? "newpath " + pathToPs(d, m) + " " + colorPs(fill) + " setrgbcolor fill" : "";
    }

    async function walk(el, m, st) {
      const start = out.length; // dónde empiezan los hijos de un grupo en la salida
      const tag = el.tagName.toLowerCase();
      if (["defs", "clippath", "style", "lineargradient", "radialgradient", "title", "desc", "metadata"].includes(tag)) return;
      const style = Object.assign({}, st);
      for (const a of ["fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "fill-rule"]) if (el.hasAttribute(a)) style[a] = el.getAttribute(a);
      let mm = m;
      if (tag === "svg" && el !== root) {
        const x = num(el, "x"), y = num(el, "y"), w = num(el, "width"), h = num(el, "height");
        const v = (el.getAttribute("viewBox") || "").split(/[\s,]+/).map(Number);
        mm = mul(mm, [1, 0, 0, 1, x, y]);
        if (v.length === 4 && v[2] && v[3]) mm = mul(mm, [w / v[2], 0, 0, h / v[3], -v[0] * (w / v[2]), -v[1] * (h / v[3])]);
      }
      if (el.hasAttribute("transform")) mm = mul(mm, parseTransform(el.getAttribute("transform")));
      const clip = refId(el.getAttribute("clip-path"));
      const clipCode = clip ? clipPs(clip, mm) : null;
      const chunk = [];

      if (tag === "svg" || tag === "g") {
        for (const ch of Array.from(el.children)) await walk(ch, mm, style);
      } else if (tag === "image") {
        chunk.push(await imagePs(el, mm));
      } else if (tag === "text") {
        const f = style.fill && style.fill !== "none" ? style.fill : "#000000";
        chunk.push(await textPs(el, mm, f));
      } else {
        const d = shapePath(el);
        if (d) {
          const ps = "newpath " + pathToPs(d, mm);
          const fill = style.fill == null ? "#000000" : style.fill;
          const gid = refId(fill);
          if (gid && byId(gid)) chunk.push("gsave " + ps + " clip " + gradientPs(byId(gid), el, mm) + " shfill grestore");
          else if (fill !== "none" && /^#[0-9a-fA-F]{6}$/.test(fill)) chunk.push(ps + " " + colorPs(fill) + " setrgbcolor " + (style["fill-rule"] === "evenodd" ? "eofill" : "fill"));
          if (style.stroke && style.stroke !== "none" && /^#[0-9a-fA-F]{6}$/.test(style.stroke)) {
            const cap = { butt: 0, round: 1, square: 2 }[style["stroke-linecap"]] || 0;
            const join = { miter: 0, round: 1, bevel: 2 }[style["stroke-linejoin"]] || 0;
            chunk.push(ps + " " + fmt((parseFloat(style["stroke-width"]) || 1) * scaleOf(mm)) + " setlinewidth " + cap + " setlinecap " + join + " setlinejoin " + colorPs(style.stroke) + " setrgbcolor stroke");
          }
        }
      }
      if (tag === "svg" || tag === "g") {
        // Los hijos se escriben dentro del recorte del grupo.
        const inner = out.splice(start);
        if (clipCode) out.push("gsave " + clipCode, ...inner, "grestore");
        else out.push(...inner);
        return;
      }
      const code = chunk.filter(Boolean).join("\n");
      if (!code) return;
      out.push(clipCode ? "gsave " + clipCode + "\n" + code + "\ngrestore" : code);
    }
    // PostScript tiene el origen abajo a la izquierda: se invierte el eje Y.
    await walk(root, [s, 0, 0, -s, 0, hPt], {});
    return wrap(out.join("\n"), opts.widthPt, hPt, opts.title);
  }

  return { pathToPs, shading, imageHex, wrap, fromSvg, parseTransform, fmt };
});
