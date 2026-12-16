// QR Studio — guarda la resolución (ppp) dentro del archivo, para que al imprimir salga del tamaño pedido.
// PNG: bloque pHYs (píxeles por metro). JPEG: densidad del segmento JFIF.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.dpi = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  let table = null;
  function crc32(bytes) {
    if (!table) {
      table = new Uint32Array(256);
      for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        table[n] = c >>> 0;
      }
    }
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) crc = table[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }
  const u32 = (b, i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
  const putU32 = (b, i, v) => { b[i] = v >>> 24; b[i + 1] = (v >>> 16) & 255; b[i + 2] = (v >>> 8) & 255; b[i + 3] = v & 255; };

  function setPngDpi(bytes, dpi) {
    const ppm = Math.round(dpi / 0.0254);
    const phys = new Uint8Array(21);
    putU32(phys, 0, 9);
    phys.set([0x70, 0x48, 0x59, 0x73], 4); // «pHYs»
    putU32(phys, 8, ppm);
    putU32(phys, 12, ppm);
    phys[16] = 1; // unidad: metro
    putU32(phys, 17, crc32(phys.subarray(4, 17)));
    // Se recorren los bloques: el pHYs va tras IHDR y se quita cualquier otro.
    const parts = [bytes.subarray(0, 8)];
    for (let i = 8; i < bytes.length;) {
      const len = u32(bytes, i);
      const type = String.fromCharCode(bytes[i + 4], bytes[i + 5], bytes[i + 6], bytes[i + 7]);
      const chunk = bytes.subarray(i, i + 12 + len);
      if (type !== "pHYs") parts.push(chunk);
      if (type === "IHDR") parts.push(phys);
      i += 12 + len;
    }
    const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
    let o = 0;
    for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  }

  function setJpegDpi(bytes, dpi) {
    const isJfif = bytes[2] === 0xff && bytes[3] === 0xe0 && String.fromCharCode(bytes[6], bytes[7], bytes[8], bytes[9]) === "JFIF" && bytes[10] === 0;
    if (isJfif) {
      const out = new Uint8Array(bytes);
      out[13] = 1; // puntos por pulgada
      out[14] = dpi >> 8; out[15] = dpi & 255;
      out[16] = dpi >> 8; out[17] = dpi & 255;
      return out;
    }
    // Sin JFIF: se añade un APP0 JFIF justo después de SOI.
    const app0 = new Uint8Array([0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 1, dpi >> 8, dpi & 255, dpi >> 8, dpi & 255, 0, 0]);
    const out = new Uint8Array(bytes.length + app0.length);
    out.set(bytes.subarray(0, 2), 0);
    out.set(app0, 2);
    out.set(bytes.subarray(2), 2 + app0.length);
    return out;
  }

  return { setPngDpi, setJpegDpi, crc32 };
});
