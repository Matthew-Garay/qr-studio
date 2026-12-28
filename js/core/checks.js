// QR Studio — comprobaciones de legibilidad.
// Revisa el diseño y devuelve avisos claros antes de imprimir.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.checks = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Traducción de los textos (ver js/i18n.js). En Node se carga con require.
  const I18N = typeof module === "object" && module.exports
    ? require("../i18n.js")
    : (typeof self !== "undefined" && self.QRS && self.QRS.i18n) || null;
  const tr = (key, ...args) => (I18N ? I18N.t(key, ...args) : key.replace(/\{(\d+)\}/g, (m, i) => (args[i] !== undefined ? args[i] : m)));

  function hexToRgb(hex) {
    let h = String(hex || "").replace("#", "").trim();
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h.slice(0, 6), 16);
    if (!isFinite(n)) return [0, 0, 0];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function luminance(hex) {
    const c = hexToRgb(hex).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  const ECC_CAPACITY = { L: 7, M: 15, Q: 25, H: 30 };
  const MODULE_MM = 0.4; // tamaño de módulo cómodo para cámaras de teléfono

  // Con módulos más pequeños (dotScale < 1) cada módulo necesita más sitio para verse igual de grande.
  function minPrintCm(moduleCount, quiet, dotScale = 1) {
    const cm = ((moduleCount + 2 * quiet) * MODULE_MM) / 10 / (dotScale || 1);
    return Math.max(2, Math.ceil(Math.round(cm * 1000) / 100) / 10);
  }

  // input: { fg: [hex], bg: [hex] | null (transparente), ecc, logo (0..0.5), quiet, moduleCount }
  function analyze(o) {
    const out = [];

    // Contraste
    if (!o.bg || !o.bg.length) {
      out.push({ id: "contrast", level: "warn", title: "Fondo transparente", detail: "Se leerá bien solo si lo pones sobre un fondo claro y liso." });
    } else {
      let worst = Infinity;
      for (const f of o.fg) for (const b of o.bg) worst = Math.min(worst, contrast(f, b));
      const avg = (list) => list.reduce((s, c) => s + luminance(c), 0) / list.length;
      const inverted = avg(o.fg) > avg(o.bg);
      const ratio = worst.toFixed(1).replace(".0", "");
      if (worst < 3) {
        out.push({ id: "contrast", level: "bad", title: tr("Poco contraste ({0}:1)", ratio), detail: "La cámara no distingue los módulos del fondo. Oscurece los módulos o aclara el fondo.", fix: { label: "Usar negro sobre blanco", action: "colors-default" } });
      } else if (inverted) {
        out.push({ id: "contrast", level: "warn", title: "Colores invertidos", detail: "Módulos claros sobre fondo oscuro: los teléfonos recientes lo leen, algunos lectores antiguos no.", fix: { label: "Intercambiar colores", action: "colors-swap" } });
      } else if (worst < 4.5) {
        out.push({ id: "contrast", level: "warn", title: tr("Contraste justo ({0}:1)", ratio), detail: "Se lee con buena luz. Con poca luz o impreso pequeño puede fallar." });
      } else {
        out.push({ id: "contrast", level: "ok", title: tr("Buen contraste ({0}:1)", ratio), detail: "Los módulos se distinguen bien del fondo." });
      }
    }

    // Imagen de fondo: se compara cada color de módulo con la zona menos favorable de la imagen
    // (la más oscura si los módulos son oscuros, la más clara si son claros).
    if (o.bgImage) {
      const fromLuma = (l, hex) => { const lf = luminance(hex); return (Math.max(l, lf) + 0.05) / (Math.min(l, lf) + 0.05); };
      let worst = Infinity;
      for (const f of o.fg) worst = Math.min(worst, fromLuma(luminance(f) < o.bgImage.mean ? o.bgImage.p10 : o.bgImage.p90, f));
      const fix = { label: "Bajar la intensidad", action: "bg-image-soft" };
      const ratio = worst.toFixed(1).replace(".0", "");
      if (worst < 3) out.push({ id: "bg-image", level: "bad", title: "Imagen de fondo con poco contraste", detail: tr("En algunas zonas los módulos se confunden con la imagen ({0}:1). Baja la intensidad o usa una imagen más suave.", ratio), fix });
      else if (worst < 4.5) out.push({ id: "bg-image", level: "warn", title: "Imagen de fondo con poco contraste", detail: tr("Se lee con buena luz, pero hay zonas justas ({0}:1).", ratio), fix });
      else out.push({ id: "bg-image", level: "ok", title: "La imagen de fondo deja leer el código", detail: "Los módulos destacan sobre toda la imagen." });
    }

    // Logo
    if (o.logo > 0) {
      const cap = ECC_CAPACITY[o.ecc] || 15;
      const lowEcc = o.ecc === "L" || o.ecc === "M";
      if (lowEcc && o.logo > 0.2) {
        out.push({ id: "logo", level: o.logo > 0.35 ? "bad" : "warn", title: tr("Logo grande para la corrección {0}", o.ecc), detail: tr("Con corrección {0} el código solo se recupera del {1} % de daño. Sube a H para que el logo no estorbe.", o.ecc, cap), fix: { label: "Cambiar a corrección H", action: "ecc-h" } });
      } else if (o.logo > 0.42) {
        out.push({ id: "logo", level: "warn", title: "Logo al límite", detail: "Tapa casi todo lo que el código puede perder. Redúcelo un poco si vas a imprimir pequeño." });
      } else {
        out.push({ id: "logo", level: "ok", title: "El logo cabe sin problema", detail: tr("La corrección {0} compensa lo que tapa.", o.ecc) });
      }
    }

    // Margen (zona de silencio)
    if (o.quiet >= 4) out.push({ id: "quiet", level: "ok", title: "Margen correcto", detail: tr("Deja {0} módulos libres alrededor, lo que pide la norma.", o.quiet) });
    else if (o.quiet >= 2) out.push({ id: "quiet", level: "warn", title: "Margen justo", detail: "Funciona sobre fondo liso. Sobre fotos o dibujos usa 4 módulos.", fix: { label: "Poner margen de 4", action: "quiet-4" } });
    else out.push({ id: "quiet", level: "bad", title: "Sin margen", detail: "Sin espacio libre alrededor, la cámara no encuentra dónde empieza el código.", fix: { label: "Poner margen de 4", action: "quiet-4" } });

    // Densidad
    const n = o.moduleCount;
    const scale = o.dotScale || 1;
    const cm = minPrintCm(n, o.quiet, scale);
    if (scale < 0.76) out.push({ id: "dots", level: "warn", title: "Módulos finos", detail: "Se leen peor de lejos: imprímelo más grande." });
    if (n > 97) out.push({ id: "density", level: "bad", title: "Demasiado contenido", detail: tr("Con {0} × {0} módulos cuesta leerlo. Acorta el enlace o el texto.", n) });
    else if (n > 57) out.push({ id: "density", level: "warn", title: "Código denso", detail: tr("Imprímelo de al menos {0} cm por lado.", cm) });
    else out.push({ id: "density", level: "ok", title: tr("Tamaño mínimo {0} cm", cm), detail: "Para leerlo a más distancia, cuenta 1 cm por cada 10 cm de distancia." });

    return out;
  }

  return { analyze, contrast, luminance, hexToRgb, minPrintCm };
});
