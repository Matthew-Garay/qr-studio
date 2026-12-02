// QR Studio — logo compuesto: recorte (círculo o esquinas redondeadas), placa de fondo y borde.
// Devuelve un PNG de 512×512 que es lo que recibe la librería del código.
// Sin forma, placa ni borde devuelve la imagen original tal cual (un SVG sigue siendo vectorial).
window.QRS = window.QRS || {};
window.QRS.logo = (function () {
  "use strict";

  const SIZE = 512;

  function isPlain(o) {
    return o.shape === "original" && !(o.plate && o.plate.on) && !(o.border && o.border.width > 0);
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("No se pudo abrir el logo."));
      img.src = src;
    });
  }

  // Traza la forma en el rectángulo (x, y, s, s).
  function shapePath(ctx, shape, x, y, s) {
    ctx.beginPath();
    if (shape === "circle") ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2);
    else {
      const r = shape === "rounded" ? s * 0.22 : s * 0.12;
      ctx.roundRect(x, y, s, s, r);
    }
  }

  async function compose(originalSrc, opts) {
    if (!originalSrc || isPlain(opts)) return originalSrc;
    const img = await loadImage(originalSrc);
    const c = document.createElement("canvas");
    c.width = c.height = SIZE;
    const ctx = c.getContext("2d");
    const plateOn = opts.plate && opts.plate.on;
    const bw = opts.border && opts.border.width > 0 ? opts.border.width * SIZE : 0;

    // Placa: ocupa todo el lienzo con la forma elegida.
    if (plateOn) {
      shapePath(ctx, opts.shape, 0, 0, SIZE);
      ctx.fillStyle = opts.plate.color;
      ctx.fill();
    }

    // Imagen: dentro del borde y, si hay placa, con su margen.
    const inset = bw + (plateOn ? opts.plate.padding * SIZE : 0);
    const box = SIZE - 2 * inset;
    const w = img.naturalWidth || SIZE, h = img.naturalHeight || SIZE;
    ctx.save();
    if (opts.shape === "original") {
      // Sin recorte la imagen se ve entera (contain).
      const k = Math.min(box / w, box / h);
      ctx.drawImage(img, inset + (box - w * k) / 2, inset + (box - h * k) / 2, w * k, h * k);
    } else {
      // Con recorte se rellena la forma (cover).
      shapePath(ctx, opts.shape, inset, inset, box);
      ctx.clip();
      const k = Math.max(box / w, box / h);
      ctx.drawImage(img, inset + (box - w * k) / 2, inset + (box - h * k) / 2, w * k, h * k);
    }
    ctx.restore();

    // Borde: trazo interior pegado al contorno.
    if (bw > 0) {
      shapePath(ctx, opts.shape, bw / 2, bw / 2, SIZE - bw);
      ctx.lineWidth = bw;
      ctx.strokeStyle = opts.border.color;
      ctx.stroke();
    }
    return c.toDataURL("image/png");
  }

  return { compose, isPlain, SIZE };
})();
