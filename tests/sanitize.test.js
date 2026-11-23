const test = require("node:test");
const assert = require("node:assert/strict");
const S = require("../js/core/sanitize.js");

const DEF = {
  type: "url",
  content: { url: { url: "" } },
  style: {
    shape: "square", dots: "rounded", eyeFrame: "extra-rounded", eyeDot: "dot",
    fill: { mode: "solid", c1: "#17212B", c2: "#2B3BD6", angle: 45 },
    eyes: { same: true, frame: "#2B3BD6", dot: "#17212B" },
    bg: { mode: "solid", c1: "#FFFFFF", c2: "#E4E8FF", angle: 135, radius: 4 },
    ecc: "M", quiet: 4
  },
  logo: { src: "", icon: "", size: 0.3, margin: 6, hideDots: true },
  frame: { type: "none", text: "Escanéame", color: "#17212B", textColor: "#FFFFFF" }
};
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
