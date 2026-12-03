// Pruebas de idiomas en Chrome: node tests/e2e/idiomas.js
// Recorre los idiomas con el menú real y comprueba: que no quede texto en español, la dirección del
// texto, el teclado, que el menú quepa en 360 px, y (si axe-core está instalado) la accesibilidad.
// Requiere puppeteer-core y Chrome. Ruta de Chrome: variable CHROME_PATH o las rutas habituales.
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");
const { ROOT, CHROME, serve } = require("./util.js");

const PORT = 5191;
const BASE = "http://localhost:" + PORT + "/";
const AXE = path.join(ROOT, "node_modules", "axe-core", "axe.min.js");
const RTL = ["ar", "ur"];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
function check(name, ok, detail) {
  console.log((ok ? "  ✔ " : "  ✖ ") + name + (detail ? " — " + detail : ""));
  if (!ok) failures++;
}

// Textos de la página que siguen en español aunque el idioma activo sea otro.
const leftovers = (page) => page.evaluate(() => {
  const I = window.QRS.i18n;
  const out = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const s = n.nodeValue.trim();
    if (s && I.KEYS.has(s) && I.t(s) !== s && !(n.parentElement && n.parentElement.closest("script,style"))) out.push(s);
  }
  document.querySelectorAll("[placeholder],[title],[aria-label]").forEach((el) => {
    for (const a of ["placeholder", "title", "aria-label"]) {
      const v = el.getAttribute(a);
      if (v && I.KEYS.has(v.trim()) && I.t(v.trim()) !== v.trim()) out.push("@" + a + ": " + v.trim());
    }
  });
  return [...new Set(out)];
});

(async () => {
  if (!CHROME) { console.error("No se encontró Chrome. Define CHROME_PATH."); process.exit(1); }
  const server = serve(PORT);
  await new Promise((r) => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  // Español fijo: el título de referencia no debe depender del idioma del navegador (en CI es inglés).
  await page.evaluate(() => localStorage.setItem("qrstudio.idioma", "es"));
  await page.reload({ waitUntil: "networkidle0" });
  await wait(800);

  const codes = await page.evaluate(() => window.QRS.i18n.LANGS.map((l) => l.code));
  const esTitle = await page.title();
  check("el título de referencia está en español", esTitle.startsWith("QR Studio: generador"), esTitle.slice(0, 40));

  console.log("Menú de idiomas (" + codes.length + " idiomas)");
  check("el menú tiene un elemento por idioma", (await page.$$("#langMenu [role=menuitemradio]")).length === codes.length);
  for (const code of codes) {
    await page.click("#langBtn");
    await page.click('#langMenu [role=menuitemradio][data-lang="' + code + '"]');
    await wait(350);
    const state = await page.evaluate(() => ({
      dir: document.documentElement.dir, lang: document.documentElement.lang, title: document.title,
      menuHidden: document.getElementById("langMenu").hidden,
      checked: [...document.querySelectorAll("#langMenu [role=menuitemradio][aria-checked=true]")].map((b) => b.dataset.lang)
    }));
    const left = await leftovers(page);
    const expectDir = RTL.includes(code) ? "rtl" : "ltr";
    check(code + ": cambia el idioma del documento", state.lang === code, state.lang);
    check(code + ": dirección del texto " + expectDir, state.dir === expectDir, state.dir || "(vacía)");
    check(code + ": el menú se cierra al elegir", state.menuHidden === true);
    check(code + ": marca el idioma activo", state.checked.length === 1 && state.checked[0] === code, state.checked.join(","));
    if (code !== "es") {
      check(code + ": el título de la página se traduce", state.title !== esTitle, state.title.slice(0, 40));
    }
    check(code + ": sin textos en español", left.length === 0, left.slice(0, 3).join(" | "));
  }
  await page.click("#langBtn");
  await page.click('#langMenu [role=menuitemradio][data-lang="es"]');
  await wait(300);

  console.log("Teclado");
  await page.focus("#langBtn");
  await page.keyboard.press("ArrowDown");
  const opened = await page.evaluate(() => ({ hidden: document.getElementById("langMenu").hidden, focus: document.activeElement.dataset.lang }));
  check("ArrowDown abre el menú y enfoca el idioma activo", !opened.hidden && opened.focus === "es", JSON.stringify(opened));
  await page.keyboard.press("ArrowDown");
  check("ArrowDown mueve el foco al siguiente idioma", (await page.evaluate(() => document.activeElement.dataset.lang)) === "fr");
  await page.keyboard.press("End");
  check("End va al último idioma", (await page.evaluate(() => document.activeElement.dataset.lang)) === codes[codes.length - 1]);
  await page.keyboard.press("Escape");
  const closed = await page.evaluate(() => ({ hidden: document.getElementById("langMenu").hidden, focus: document.activeElement.id }));
  check("Escape cierra el menú y devuelve el foco al botón", closed.hidden && closed.focus === "langBtn", JSON.stringify(closed));

  console.log("Pantallas estrechas (360 px, menú «Más opciones»)");
  await page.setViewport({ width: 360, height: 740 });
  await wait(200);
  for (const code of codes) {
    await page.evaluate((c) => window.QRS.i18n.setLang(c), code);
    await wait(250);
    await page.evaluate(() => { document.getElementById("barMore").classList.remove("open"); });
    await page.click("#moreBtn");
    await page.click("#langBtn");
    const r = await page.evaluate(() => {
      const b = document.getElementById("langMenu").getBoundingClientRect();
      return { inside: b.left >= 0 && b.right <= innerWidth + 0.5, overflow: document.documentElement.scrollWidth - innerWidth };
    });
    check(code + ": el menú cabe en 360 px", r.inside && r.overflow <= 0, r.inside ? "" : "sale de la pantalla");
    await page.keyboard.press("Escape");
    await wait(80);
  }
  await page.evaluate(() => window.QRS.i18n.setLang("es"));
  await page.setViewport({ width: 1280, height: 800 });

  console.log("Accesibilidad (axe-core, WCAG 2.x A y AA)");
  if (fs.existsSync(AXE)) {
    // Como archivo externo del mismo origen: la CSP de la app (script-src 'self') bloquea el script en línea.
    await page.addScriptTag({ url: BASE + "node_modules/axe-core/axe.min.js" });
    for (const code of ["es", "ar", "zh-TW"]) {
      await page.evaluate((c) => window.QRS.i18n.setLang(c), code);
      await wait(300);
      const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] } })).violations.map((x) => ({ id: x.id, impact: x.impact, n: x.nodes.length })));
      const serious = v.filter((x) => x.impact === "serious" || x.impact === "critical");
      check(code + ": sin infracciones graves de accesibilidad", serious.length === 0, serious.map((x) => x.id + "×" + x.n).join(", "));
      if (v.length > serious.length) console.log("    (leves: " + v.filter((x) => !serious.includes(x)).map((x) => x.id).join(", ") + ")");
    }
    await page.evaluate(() => window.QRS.i18n.setLang("es"));
  } else {
    console.log("  · axe-core no está instalado: se omite. Instálalo con «npm install --no-save axe-core».");
  }

  console.log("Seguridad y errores");
  check("sin errores en la consola", !errors.length, errors.slice(0, 3).join(" | "));

  await browser.close();
  server.close();
  console.log(failures ? "\n" + failures + " comprobaciones fallaron" : "\nTodo correcto");
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
