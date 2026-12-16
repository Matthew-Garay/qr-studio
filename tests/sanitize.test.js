const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../js/core/sanitize.js");

const DEF = JSON.parse(JSON.stringify(require("../js/core/defaults.js").DEFAULT_DOC));
DEF.content = { url: { url: "" } };
const TYPES = ["url", "text", "wifi"];

test("conserva un diseño válido", () => {
  const d = JSON.parse(JSON.stringify(DEF));
  d.style.fill.c1 = "#ff0000";
  d.frame.type = "bubble";
  const r = S.sanitizeDoc(d, DEF, TYPES);
  assert.equal(r.style.fill.c1, "#FF0000");
  assert.equal(r.frame.type, "bubble");
});

test("rechaza colores con código inyectado", () => {
  const d = JSON.parse(JSON.stringify(DEF));
  d.style.fill.c1 = '"><img src=x onerror=alert(1)>';
  d.frame.color = "red;background:url(x)";
  const r = S.sanitizeDoc(d, DEF, TYPES);
  assert.equal(r.style.fill.c1, "#17212B");
  assert.equal(r.frame.color, "#17212B");
});

test("convierte ángulos, radios y márgenes en números dentro de rango", () => {
  const d = JSON.parse(JSON.stringify(DEF));
  d.style.fill.angle = '0)"/><script>alert(1)</script>';
  d.style.bg.radius = 900;
  d.style.quiet = -3;
  d.logo.size = 5;
  const r = S.sanitizeDoc(d, DEF, TYPES);
  assert.equal(r.style.fill.angle, 45);
  assert.equal(r.style.bg.radius, 50);
  assert.equal(r.style.quiet, 0);
  assert.equal(r.logo.size, 0.5);
});

test("valores desconocidos vuelven al predeterminado", () => {
  const d = JSON.parse(JSON.stringify(DEF));
  d.type = "nada";
  d.frame.type = "circle";
  d.style.dots = "estrellas";
  d.style.ecc = "Z";
  d.style.fill.mode = "neon";
  const r = S.sanitizeDoc(d, DEF, TYPES);
  assert.equal(r.type, "url");
  assert.equal(r.frame.type, "none");
  assert.equal(r.style.dots, "rounded");
  assert.equal(r.style.ecc, "M");
  assert.equal(r.style.fill.mode, "solid");
});

test("el logo solo admite imágenes en data URL", () => {
  const d = JSON.parse(JSON.stringify(DEF));
  d.logo.src = "javascript:alert(1)";
  assert.equal(S.sanitizeDoc(d, DEF, TYPES).logo.src, "");
  d.logo.src = "https://ejemplo.com/logo.png";
  assert.equal(S.sanitizeDoc(d, DEF, TYPES).logo.src, "");
  d.logo.src = "data:image/png;base64,AAAA";
  assert.equal(S.sanitizeDoc(d, DEF, TYPES).logo.src, "data:image/png;base64,AAAA");
});

test("contenido: solo texto plano por campo y documento vacío no revienta", () => {
  const r = S.sanitizeDoc({ content: { url: { url: "a.com", raro: { x: 1 } }, "__proto__": { y: 1 } } }, DEF, TYPES);
  assert.equal(r.content.url.url, "a.com");
  assert.equal(r.content.url.raro, undefined);
  assert.equal(S.sanitizeDoc(null, DEF, TYPES).style.dots, "rounded");
});

// ---------- modelo 2.1: campos nuevos y migración de diseños v2 ----------
const DF = require("../js/core/defaults.js");
const D = DF.DEFAULT_DOC;
const ids = ["url", "text", "wifi", "location"];
const san = (x) => S.sanitizeDoc(x, D, ids);

test("migra c1/c2 a stops y conserva c1 como color liso", () => {
  const d = san({ style: { fill: { mode: "linear", c1: "#B3124F", c2: "#D35400", angle: 45 } } });
  assert.deepEqual(d.style.fill.stops, [{ offset: 0, color: "#B3124F" }, { offset: 1, color: "#D35400" }]);
  assert.equal(d.style.fill.c1, "#B3124F");
  assert.equal(d.style.fill.mode, "linear");
  assert.equal("c2" in d.style.fill, false);
});

test("stops: recorta a 5, ordena, rellena hasta 2 y limita offset", () => {
  const seven = Array.from({ length: 7 }, (_, i) => ({ offset: 1 - i / 6, color: "#00000" + i }));
  const r = san({ style: { fill: { mode: "linear", stops: seven } } }).style.fill.stops;
  assert.equal(r.length, 5);
  assert.ok(r.every((s, i) => i === 0 || s.offset >= r[i - 1].offset));
  const big = san({ style: { fill: { mode: "linear", stops: [{ offset: 2, color: "#FF0000" }, { offset: -1, color: "#00FF00" }] } } }).style.fill.stops;
  assert.deepEqual(big, [{ offset: 0, color: "#00FF00" }, { offset: 1, color: "#FF0000" }]);
  const one = san({ style: { bg: { mode: "linear", stops: [{ offset: 0.3, color: "#123456" }] } } }).style.bg.stops;
  assert.equal(one.length, 2);
  assert.equal(one[0].color, "#123456");
  const bad = san({ style: { fill: { stops: [{ offset: 0, color: "red" }, { offset: 1, color: '"><x' }] } } }).style.fill.stops;
  assert.deepEqual(bad, D.style.fill.stops);
});

test("eyes.same booleano migra a mode", () => {
  assert.equal(san({ style: { eyes: { same: false } } }).style.eyes.mode, "custom");
  assert.equal(san({ style: { eyes: { same: true } } }).style.eyes.mode, "same");
  assert.equal(san({ style: { eyes: { mode: "each" } } }).style.eyes.mode, "each");
  assert.equal(san({ style: { eyes: { mode: "raro" } } }).style.eyes.mode, "same");
  const c = san({ style: { eyes: { mode: "each", corners: [{ frame: "#FF0000", dot: "x" }] } } }).style.eyes.corners;
  assert.equal(c.length, 3);
  assert.equal(c[0].frame, "#FF0000");
  assert.equal(c[0].dot, D.style.eyes.corners[0].dot);
});

test("dotScale, opacidad de imagen, plate.padding y border.width se limitan", () => {
  const d = san({ style: { dotScale: 0.2, bg: { image: { src: "data:image/png;base64,AA", opacity: 0.9 } } },
    logo: { plate: { on: true, padding: 1 }, border: { width: 1 } } });
  assert.equal(d.style.dotScale, 0.6);
  assert.equal(d.style.bg.image.opacity, 0.7);
  assert.equal(d.logo.plate.padding, 0.3);
  assert.equal(d.logo.plate.on, true);
  assert.equal(d.logo.border.width, 0.1);
  assert.equal(san({ style: { bg: { image: { opacity: 0 } } } }).style.bg.image.opacity, 0.1);
});

test("bg.image.src y logo.original solo aceptan data:image", () => {
  const d = san({ style: { bg: { image: { src: "javascript:x" } } }, logo: { original: "https://x.com/a.png" } });
  assert.equal(d.style.bg.image.src, "");
  assert.equal(d.logo.original, "");
  assert.equal(san({ logo: { original: "data:image/png;base64,AA" } }).logo.original, "data:image/png;base64,AA");
});

test("frame: tipo y fuente desconocidos vuelven al valor por defecto; text2 se corta a 40", () => {
  const d = san({ frame: { type: "estrella", font: "comic", text2: "x".repeat(60), icon: "<svg>", showPassword: "sí" } });
  assert.equal(d.frame.type, D.frame.type);
  assert.equal(d.frame.font, "bricolage");
  assert.equal(d.frame.text2.length, 40);
  assert.equal(d.frame.icon, "");
  assert.equal(d.frame.showPassword, true);
  const ok = san({ frame: { type: "wifi-card", font: "caveat", icon: "wifi", showPassword: false } });
  assert.deepEqual([ok.frame.type, ok.frame.font, ok.frame.icon, ok.frame.showPassword], ["wifi-card", "caveat", "wifi", false]);
  assert.deepEqual(S.FRAME_IDS, ["none", "border", "label-bottom", "label-top", "bubble", "viewfinder", "wifi-card", "sticker", "table-tent"]);
  assert.deepEqual(S.FONT_IDS, ["bricolage", "inter", "dm-serif", "space-mono", "caveat", "archivo-black"]);
});

test("logo: forma desconocida vuelve a original", () => {
  assert.equal(san({ logo: { shape: "estrella" } }).logo.shape, "original");
  assert.equal(san({ logo: { shape: "circle" } }).logo.shape, "circle");
});

test("ubicación guardada con mode geo se abre sin modo", () => {
  const d = san({ type: "location", content: { location: { lat: "1", lng: "2", mode: "geo" } } });
  assert.equal("mode" in d.content.location, false);
  assert.equal(d.content.location.lat, "1");
});

test("documento v2 completo sale igual salvo los campos nuevos", () => {
  const v2 = {
    type: "url", content: { url: { url: "a.com" } },
    style: { shape: "circle", dots: "dots", eyeFrame: "dot", eyeDot: "dot",
      fill: { mode: "radial", c1: "#0E6E7A", c2: "#0B2F73", angle: 90 },
      eyes: { same: false, frame: "#111111", dot: "#222222" },
      bg: { mode: "linear", c1: "#FFFFFF", c2: "#EEEEEE", angle: 30, radius: 12 }, ecc: "H", quiet: 3 },
    logo: { src: "data:image/png;base64,AA", icon: "", size: 0.25, margin: 4, hideDots: false },
    frame: { type: "bubble", text: "Hola", color: "#0B2F73", textColor: "#FFFFFF" }
  };
  const d = san(v2);
  assert.deepEqual([d.style.shape, d.style.dots, d.style.eyeFrame, d.style.eyeDot, d.style.ecc, d.style.quiet], ["circle", "dots", "dot", "dot", "H", 3]);
  assert.deepEqual([d.style.fill.mode, d.style.fill.c1, d.style.fill.angle], ["radial", "#0E6E7A", 90]);
  assert.deepEqual(d.style.fill.stops.map((s) => s.color), ["#0E6E7A", "#0B2F73"]);
  assert.deepEqual([d.style.eyes.mode, d.style.eyes.frame, d.style.eyes.dot], ["custom", "#111111", "#222222"]);
  assert.deepEqual([d.style.bg.mode, d.style.bg.c1, d.style.bg.angle, d.style.bg.radius], ["linear", "#FFFFFF", 30, 12]);
  assert.deepEqual(d.style.bg.stops.map((s) => s.color), ["#FFFFFF", "#EEEEEE"]);
  assert.equal(d.style.dotScale, 1);
  assert.equal(d.style.bg.image.src, "");
  assert.deepEqual([d.logo.src, d.logo.size, d.logo.margin, d.logo.hideDots, d.logo.shape], ["data:image/png;base64,AA", 0.25, 4, false, "original"]);
  assert.equal(d.logo.original, "data:image/png;base64,AA");
  assert.deepEqual([d.frame.type, d.frame.text, d.frame.color, d.frame.font, d.frame.text2], ["bubble", "Hola", "#0B2F73", "bricolage", ""]);
});

test("los estilos listos ya vienen en el formato nuevo", () => {
  for (const p of DF.PRESETS) {
    assert.equal("c2" in (p.style.fill || {}), false, p.name);
    assert.equal("same" in (p.style.eyes || {}), false, p.name);
    if (p.style.fill.mode !== "solid") assert.ok(p.style.fill.stops.length >= 2, p.name);
  }
});

test("un icono sin logo compuesto (enlace compartido) conserva el icono", () => {
  const d = san({ logo: { src: "", original: "data:image/svg+xml,a", icon: "wifi" } });
  assert.equal(d.logo.icon, "wifi");
  assert.equal(d.logo.original, "data:image/svg+xml,a");
});
