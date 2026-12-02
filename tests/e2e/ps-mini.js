// Intérprete mínimo de PostScript, solo para las pruebas: dibuja en un lienzo el subconjunto que genera
// js/core/eps.js (rutas, rellenos, trazos, recortes, degradados shfill e imágenes colorimage).
// No sustituye a Ghostscript (que en CI valida el archivo de verdad), pero comprueba la geometría y los colores.
window.psMini = (function () {
  "use strict";

  function tokenize(src) {
    const toks = [];
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (ch === "%") { while (i < src.length && src[i] !== "\n") i++; continue; }
      if (/\s/.test(ch)) { i++; continue; }
      if (src.startsWith("<<", i) || src.startsWith(">>", i)) { toks.push({ t: src.slice(i, i + 2), at: i }); i += 2; continue; }
      if (ch === "[" || ch === "]") { toks.push({ t: ch, at: i }); i++; continue; }
      let j = i;
      while (j < src.length && !/[\s[\]<>%]/.test(src[j])) j++;
      if (j === i) j = i + 1;
      toks.push({ t: src.slice(i, j), at: i, end: j });
      i = j;
    }
    return toks;
  }

  // Lee un valor (número, nombre /X, arreglo o diccionario) empezando en k; devuelve [valor, siguiente k].
  function readValue(toks, k) {
    const t = toks[k].t;
    if (t === "[") {
      const arr = [];
      k++;
      while (toks[k].t !== "]") { const [v, n] = readValue(toks, k); arr.push(v); k = n; }
      return [arr, k + 1];
    }
    if (t === "<<") {
      const obj = {};
      k++;
      while (toks[k].t !== ">>") {
        const key = toks[k].t.slice(1);
        const [v, n] = readValue(toks, k + 1);
        obj[key] = v; k = n;
      }
      return [obj, k + 1];
    }
    if (t === "true" || t === "false") return [t === "true", k + 1];
    if (t[0] === "/") return [t.slice(1), k + 1];
    return [Number(t), k + 1];
  }

  function fnStops(fn) {
    const c = (a) => "rgb(" + a.map((v) => Math.round(v * 255)).join(",") + ")";
    if (fn.FunctionType === 2) return [[0, c(fn.C0)], [1, c(fn.C1)]];
    const b = [0, ...(fn.Bounds || []), 1];
    const out = [];
    fn.Functions.forEach((f, i) => { out.push([b[i], c(f.C0)], [b[i + 1], c(f.C1)]); });
    return out;
  }

  function render(eps, pxWidth) {
    const bb = /%%HiResBoundingBox: 0 0 ([\d.]+) ([\d.]+)/.exec(eps);
    const W = Number(bb[1]), H = Number(bb[2]);
    const k = pxWidth / W;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(W * k);
    canvas.height = Math.round(H * k);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k, 0, 0, -k, 0, H * k);
    const toks = tokenize(eps);
    const st = [];
    let path = new Path2D();
    const errors = [];
    for (let i = 0; i < toks.length;) {
      const t = toks[i].t;
      if (t === "[" || t === "<<" || t[0] === "/" || /^[-+]?(\d|\.\d)/.test(t) || t === "true" || t === "false") {
        const [v, n] = readValue(toks, i); st.push(v); i = n; continue;
      }
      i++;
      switch (t) {
        case "newpath": path = new Path2D(); break;
        case "moveto": { const y = st.pop(), x = st.pop(); path.moveTo(x, y); break; }
        case "lineto": { const y = st.pop(), x = st.pop(); path.lineTo(x, y); break; }
        case "curveto": { const p = st.splice(-6); path.bezierCurveTo(...p); break; }
        case "closepath": path.closePath(); break;
        case "setrgbcolor": { const [r, g, b] = st.splice(-3); ctx.fillStyle = ctx.strokeStyle = "rgb(" + [r, g, b].map((v) => Math.round(v * 255)).join(",") + ")"; break; }
        case "fill": ctx.fill(path); path = new Path2D(); break;
        case "eofill": ctx.fill(path, "evenodd"); path = new Path2D(); break;
        case "clip": ctx.clip(path); break;
        case "eoclip": ctx.clip(path, "evenodd"); break;
        case "setlinewidth": ctx.lineWidth = st.pop(); break;
        case "setlinecap": ctx.lineCap = ["butt", "round", "square"][st.pop()]; break;
        case "setlinejoin": ctx.lineJoin = ["miter", "round", "bevel"][st.pop()]; break;
        case "stroke": ctx.stroke(path); path = new Path2D(); break;
        case "gsave": ctx.save(); break;
        case "grestore": ctx.restore(); break;
        case "concat": { const m = st.pop(); ctx.transform(...m); break; }
        case "shfill": {
          const d = st.pop(), c = d.Coords;
          const g = d.ShadingType === 3 ? ctx.createRadialGradient(c[0], c[1], c[2], c[3], c[4], c[5]) : ctx.createLinearGradient(c[0], c[1], c[2], c[3]);
          for (const [o, col] of fnStops(d.Function)) g.addColorStop(Math.min(1, Math.max(0, o)), col);
          ctx.fillStyle = g;
          ctx.fillRect(-1e5, -1e5, 2e5, 2e5);
          break;
        }
        case "currentfile": {
          // pw ph 8 [matriz] currentfile /ASCIIHexDecode filter false 3 colorimage  <hex> >
          st.pop(); // matriz de la imagen
          st.pop(); // bits
          const ph = st.pop(), pw = st.pop();
          while (toks[i].t !== "colorimage") i++;
          const from = toks[i].end;
          const to = eps.indexOf(">", from);
          const hex = eps.slice(from, to).replace(/\s/g, "");
          const img = new ImageData(pw, ph);
          for (let p = 0; p < pw * ph; p++) {
            img.data[p * 4] = parseInt(hex.substr(p * 6, 2), 16);
            img.data[p * 4 + 1] = parseInt(hex.substr(p * 6 + 2, 2), 16);
            img.data[p * 4 + 2] = parseInt(hex.substr(p * 6 + 4, 2), 16);
            img.data[p * 4 + 3] = 255;
          }
          const tmp = document.createElement("canvas");
          tmp.width = pw; tmp.height = ph;
          tmp.getContext("2d").putImageData(img, 0, 0);
          ctx.drawImage(tmp, 0, 0, 1, 1);
          while (i < toks.length && toks[i].at < to + 1) i++;
          break;
        }
        case "showpage": break;
        default: errors.push(t);
      }
    }
    return { canvas, errors: Array.from(new Set(errors)) };
  }

  return { render };
})();
