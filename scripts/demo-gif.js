// Genera docs/img/demo.gif: captura los pasos de una demo con Chrome y los une con Pillow.
//   node scripts/demo-gif.js            (requiere Chrome y Python con Pillow: pip install pillow)
// 1) Este script guarda los fotogramas en una carpeta temporal y escribe frames.json con su duración.
// 2) scripts/demo-gif.py los une en docs/img/demo.gif.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const puppeteer = require("puppeteer-core");
const { ROOT, CHROME, serve } = require("../tests/e2e/util.js");

const PORT = 5192;
const BASE = "http://localhost:" + PORT + "/";
const OUT = path.join(ROOT, "docs", "img", "demo.gif");
const FRAMES = fs.mkdtempSync(path.join(os.tmpdir(), "qrdemo-"));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  if (!CHROME) { console.error("No se encontró Chrome. Define CHROME_PATH."); process.exit(1); }
  const server = serve();
  await new Promise((r) => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  await page.setViewport({ width: 960, height: 600 });
  await page.evaluate(() => localStorage.clear()).catch(() => {});
  await page.goto(BASE + "?enlace=" + encodeURIComponent("https://github.com/Matthew-Garay"), { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.setItem("qrstudio.idioma", "es"));
  await page.reload({ waitUntil: "networkidle0" });
  await wait(1200);

  // Abre una sola sección del panel de diseño, para que se vea lo que cambia.
  const openSect = (name) => page.evaluate((n) => {
    document.querySelectorAll("details.sect").forEach((d) => { d.open = d.dataset.sect === n; });
    document.querySelector('[data-sect="' + n + '"]').scrollIntoView({ block: "start" });
  }, name);
  // Cada paso: una acción y cuánto tiempo se queda el fotograma en pantalla.
  const steps = [
    { ms: 1600, act: async () => {} },
    // Degradado: se elige y se añade un tercer color con un clic en la barra.
    { ms: 1100, act: async () => { await openSect("color"); await page.click('[data-bind="style.fill.mode"][data-value="linear"]'); await wait(500); } },
    { ms: 1400, act: async () => {
      const bar = await page.$('.grad[data-grad="style.fill"] .grad-bar');
      const b = await bar.boundingBox();
      await page.mouse.click(b.x + b.width * 0.5, b.y + b.height / 2);
      await page.click('.grad[data-grad="style.fill"] .swatch-btn');
      await page.click('.cp [data-mode="hex"]').catch(() => {});
      await page.click(".cp-hex", { clickCount: 3 });
      await page.type(".cp-hex", "#7A1E3A");
      await page.keyboard.press("Escape");
      await wait(700);
    } },
    // Marco con etiqueta y una fuente con serifa.
    { ms: 1300, act: async () => { await openSect("frame"); await page.click('#frameTiles .tile[data-value="label-bottom"]'); await wait(700); } },
    { ms: 1500, act: async () => { await page.click('[data-bind="frame.font"][data-value="dm-serif"]'); await wait(900); } },
    { ms: 1000, act: async () => { await page.click("#langBtn"); await wait(250); } },
    { ms: 1100, act: async () => { await page.click('#langMenu [data-lang="ja"]'); await wait(400); } },
    { ms: 1000, act: async () => { await page.click("#langBtn"); await wait(250); } },
    { ms: 1500, act: async () => { await page.click('#langMenu [data-lang="ar"]'); await wait(450); } },
    { ms: 1200, act: async () => { await page.click("#langBtn"); await wait(250); } },
    { ms: 1800, act: async () => { await page.click('#langMenu [data-lang="es"]'); await wait(450); } }
  ];
  const frames = [];
  for (let i = 0; i < steps.length; i++) {
    await steps[i].act();
    const file = path.join(FRAMES, "frame-" + String(i + 1).padStart(2, "0") + ".png");
    await page.screenshot({ path: file });
    frames.push({ file, ms: steps[i].ms });
  }
  fs.writeFileSync(path.join(FRAMES, "frames.json"), JSON.stringify(frames));
  await browser.close();
  server.close();

  execFileSync("python", [path.join(__dirname, "demo-gif.py"), FRAMES, OUT], { stdio: "inherit" });
  console.log("Demo escrita en " + OUT + " (" + frames.length + " fotogramas).");
})().catch((e) => { console.error(e); process.exit(1); });
