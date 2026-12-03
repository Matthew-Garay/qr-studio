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

  // Cada paso: una acción y cuánto tiempo se queda el fotograma en pantalla.
  const steps = [
    { ms: 1600, act: async () => {} },
    { ms: 1100, act: async () => { await page.click('#dotTiles .tile[data-value="rounded"]'); await wait(300); } },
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
