// Pruebas en un navegador real (Chrome): node tests/e2e/browser.js
// Requiere puppeteer-core (npm i --no-save puppeteer-core) y Chrome instalado.
// Ruta de Chrome: variable CHROME_PATH o las rutas habituales de Windows, macOS y Linux.
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const puppeteer = require("puppeteer-core");

const ROOT = path.resolve(__dirname, "..", "..");
const PORT = 5190;
const BASE = "http://localhost:" + PORT + "/";
const CHROME = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"
].find((p) => p && fs.existsSync(p));

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".txt": "text/plain", ".xml": "application/xml" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
function check(name, ok, detail) {
  console.log((ok ? "  ✔ " : "  ✖ ") + name + (detail ? " — " + detail : ""));
  if (!ok) failures++;
}

(async () => {
  if (!CHROME) { console.error("No se encontró Chrome. Define CHROME_PATH."); process.exit(1); }
  await new Promise((r) => server.listen(PORT, r));
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox"] });
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  const dl = fs.mkdtempSync(path.join(os.tmpdir(), "qrstudio-"));
  const cdp = await page.target().createCDPSession();
  await cdp.send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dl });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => localStorage.setItem("qrstudio.idioma", "es")); // la prueba se escribe en español, sin importar el idioma del navegador
  await page.reload({ waitUntil: "networkidle0" });
  await page.evaluate(() => { window.__csp = []; document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(e.violatedDirective + " " + e.blockedURI)); });
  await wait(1500);

  console.log("Arranque");
  check("la política de seguridad está activa", await page.evaluate(() => !!document.querySelector('meta[http-equiv="Content-Security-Policy"]')));
  check("el código inicial se lee", (await page.$eval(".check-item .check-title", (e) => e.textContent)) === "Se lee correctamente");

  console.log("Logo");
  // Con logo (icono o imagen) el código debe terminar de dibujarse también con la política de seguridad activa.
  await page.evaluate(() => { document.querySelector('[data-sect="logo"]').open = true; });
  await page.click('.icon-pick[data-icon-name="wifi"]');
  await wait(2500);
  const logoState = await page.evaluate(() => ({
    drawn: !!(window.QRS.app.lastOut && window.QRS.app.lastOut.svg.includes("<image")),
    read: document.querySelector(".check-item .check-title").textContent
  }));
  check("con un icono como logo el código lleva el logo", logoState.drawn);
  check("con un icono como logo el código se lee", logoState.read === "Se lee correctamente", logoState.read);
  await page.click("#logoRemove");
  await wait(800);

  console.log("Tipos de contenido");
  const types = await page.evaluate(async () => {
    const { encode: E, render: R } = window.QRS;
    const samples = {
      url: { url: "tunegocio.com/menu" }, text: { text: "Hola, año ñandú 🙂" },
      wifi: { ssid: "Casa;2", password: "p@ss:w,rd", enc: "WPA" },
      vcard: { firstName: "Ana", lastName: "López", org: "Taller, S.A.", mobile: "+52 55 1234 5678" },
      email: { to: "hola@ejemplo.com", subject: "Cita" }, sms: { phone: "+525512345678", message: "Hola" },
      tel: { phone: "+525512345678" }, whatsapp: { phone: "5215512345678", message: "¿Hay mesa?" },
      location: { lat: "19.4326", lng: "-99.1332" },
      event: { title: "Boda", start: "2026-12-05T18:30" }, social: { network: "instagram", handle: "@taller" },
      crypto: { coin: "bitcoin", address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh" }
    };
    const out = {};
    for (const [t, f] of Object.entries(samples)) {
      const b = E.build(t, f);
      const o = await R.compose(window.QRS.app.doc, b.data);
      out[t] = (await R.verify(o, b.data)).ok;
    }
    return out;
  });
  for (const [t, ok] of Object.entries(types)) check(t + " se lee", ok);

  console.log("Selector de color");
  await page.evaluate(() => { document.querySelector('[data-sect="color"]').open = true; });
  await page.click('.color[data-color="style.fill.c1"] .swatch-btn');
  await wait(200);
  check("la paleta se abre", await page.$eval(".cp", (e) => !e.hidden));
  await page.click('.cp [data-mode="rgb"]');
  await page.click('[data-rgb="r"]', { clickCount: 3 });
  await page.type('[data-rgb="r"]', "200");
  check("RGB cambia el color", (await page.evaluate(() => window.QRS.app.doc.style.fill.c1)).startsWith("#C8"));
  await page.click('.cp [data-mode="hex"]');
  await page.click(".cp-hex", { clickCount: 3 });
  await page.type(".cp-hex", "#1E3");
  check("un hex a medio escribir no se aplica", (await page.evaluate(() => window.QRS.app.doc.style.fill.c1)) !== "#11EE33");
  await page.type(".cp-hex", "A8A");
  check("el hex completo sí se aplica", (await page.evaluate(() => window.QRS.app.doc.style.fill.c1)) === "#1E3A8A");
  await page.click('.color[data-color="style.fill.c1"] .swatch-btn');
  await wait(150);
  check("un segundo clic en la muestra cierra la paleta", await page.$eval(".cp", (e) => e.hidden));

  console.log("Degradados");
  await page.click('[data-bind="style.fill.mode"][data-value="linear"]');
  await wait(300);
  const handles = await page.$$('.grad[data-grad="style.fill"] [role="slider"]');
  check("el editor de degradado muestra 2 tiradores", handles.length === 2, String(handles.length));
  // clic en el centro de la barra añade una parada
  const bar = await page.$('.grad[data-grad="style.fill"] .grad-bar');
  const bb = bar && await bar.boundingBox();
  if (bb) await page.mouse.click(bb.x + bb.width * 0.5, bb.y + bb.height / 2);
  await wait(300);
  check("un clic en la barra añade una parada", (await page.evaluate(() => window.QRS.app.doc.style.fill.stops.length)) === 3);
  // teclado: Mayús+flecha mueve 10 %
  await page.focus('.grad[data-grad="style.fill"] [role="slider"][data-index="1"]');
  await page.keyboard.down("Shift"); await page.keyboard.press("ArrowRight"); await page.keyboard.up("Shift");
  await wait(200);
  check("Mayús+flecha mueve la parada un 10 %", Math.abs((await page.evaluate(() => window.QRS.app.doc.style.fill.stops[1].offset)) - 0.6) < 0.001);
  check("el tirador anuncia color y posición", /#[0-9A-F]{6} al 60 %/.test(await page.$eval('.grad[data-grad="style.fill"] [role="slider"][data-index="1"]', (e) => e.getAttribute("aria-valuetext"))));
  await page.keyboard.press("Delete");
  await wait(200);
  check("Supr quita la parada", (await page.evaluate(() => window.QRS.app.doc.style.fill.stops.length)) === 2);
  await page.evaluate(() => window.QRS.app.commitMany("e2e-grad4", (d) => {
    d.style.fill.stops = [{ offset: 0, color: "#17212B" }, { offset: 0.33, color: "#2B3BD6" }, { offset: 0.66, color: "#7A1E3A" }, { offset: 1, color: "#1F5135" }];
  }));
  await wait(2500);
  check("un degradado de 4 colores se lee", (await page.$eval(".check-item .check-title", (e) => e.textContent)) === "Se lee correctamente");
  check("el SVG lleva las 4 paradas", (await page.evaluate(() => (window.QRS.app.lastOut.svg.match(/<stop /g) || []).length)) >= 4);
  await page.evaluate(() => window.QRS.app.commitMany("e2e-grad-light", (d) => { d.style.fill.stops[2].color = "#F0F0F0"; }));
  await wait(800);
  check("una parada clara avisa de poco contraste", await page.evaluate(() => [...document.querySelectorAll(".check-title")].some((e) => /Poco contraste/.test(e.textContent))));
  await page.click('[data-bind="style.fill.mode"][data-value="solid"]');
  await wait(1500);

  console.log("Color por esquina");
  await page.click('[data-bind="style.eyes.mode"][data-value="each"]');
  await wait(300);
  check("«Cada esquina» muestra tres filas de color", (await page.$$('.corner-row')).length === 3);
  await page.evaluate(() => window.QRS.app.commitMany("e2e-corners", (d) => {
    d.style.eyes.corners = [{ frame: "#C0392B", dot: "#C0392B" }, { frame: "#1F7A3A", dot: "#1F7A3A" }, { frame: "#2B3BD6", dot: "#2B3BD6" }];
  }));
  await wait(2500);
  const cornerPx = await page.evaluate(async () => {
    const { render: R } = window.QRS;
    const out = window.QRS.app.lastOut;
    const c = await R.rasterize(out, 1000, "#FFFFFF");
    const ctx = c.getContext("2d");
    const n = out.moduleCount, q = window.QRS.app.doc.style.quiet;
    const size = (1000 * n) / (n + 2 * q), o = (1000 - size) / 2, m = size / n;
    const at = (x, y) => Array.from(ctx.getImageData(Math.round(x), Math.round(y), 1, 1).data.slice(0, 3));
    return [at(o + 3.5 * m, o + 3.5 * m), at(o + (n - 3.5) * m, o + 3.5 * m), at(o + 3.5 * m, o + (n - 3.5) * m)];
  });
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 12);
  check("la esquina superior izquierda es roja", near(cornerPx[0], [192, 57, 43]), cornerPx[0].join(","));
  check("la esquina superior derecha es verde", near(cornerPx[1], [31, 122, 58]), cornerPx[1].join(","));
  check("la esquina inferior izquierda es azul", near(cornerPx[2], [43, 59, 214]), cornerPx[2].join(","));
  check("con un color por esquina el código se lee", (await page.$eval(".check-item .check-title", (e) => e.textContent)) === "Se lee correctamente");
  await page.click('[data-bind="style.eyes.mode"][data-value="same"]');
  await wait(1200);

  console.log("Tamaño de módulo");
  await page.evaluate(() => { document.querySelector('[data-sect="shape"]').open = true; });
  await page.click('#dotTiles .tile[data-value="rounded"]');
  await wait(300);
  check("con «Redondeados» el deslizador está desactivado", await page.$eval("#dotScale", (e) => e.disabled));
  check("y explica con qué estilos funciona", await page.$eval("#dotScaleNote", (e) => !e.hidden && /Cuadrados y Puntos/.test(e.textContent)));
  await page.click('#dotTiles .tile[data-value="dots"]');
  await wait(300);
  check("con «Puntos» el deslizador está activo", await page.$eval("#dotScale", (e) => !e.disabled));
  await page.evaluate(() => window.QRS.app.commitMany("e2e-scale", (d) => { d.style.dotScale = 0.6; }));
  await wait(2500);
  check("«Puntos» al 60 % se sigue leyendo", (await page.$eval(".check-item .check-title", (e) => e.textContent)) === "Se lee correctamente");
  check("aparece el aviso «Módulos finos»", await page.evaluate(() => [...document.querySelectorAll(".check-title")].some((e) => e.textContent === "Módulos finos")));
  const radiusRatio = await page.evaluate(async () => {
    const { render: R } = window.QRS;
    const d = JSON.parse(JSON.stringify(window.QRS.app.doc));
    const full = await R.compose(Object.assign(d, { style: Object.assign(d.style, { dotScale: 1 }) }), window.QRS.app.lastOut.data);
    const r1 = Number(full.svg.match(/<circle[^>]* r="([\d.]+)"/)[1]);
    const r6 = Number(window.QRS.app.lastOut.svg.match(/<circle[^>]* r="([\d.]+)"/)[1]);
    return r6 / r1;
  });
  check("el radio es el 60 % del original", Math.abs(radiusRatio - 0.6) < 0.02, radiusRatio.toFixed(3));
  const longOk = await page.evaluate(async () => {
    const { render: R } = window.QRS;
    const data = "https://ejemplo.com/" + "carta-del-restaurante/".repeat(5) + "?mesa=12&idioma=es";
    const res = {};
    for (const dots of ["dots", "square"]) {
      const d = JSON.parse(JSON.stringify(window.QRS.app.doc));
      d.style.dots = dots; d.style.dotScale = 0.6;
      const o = await R.compose(d, data);
      res[dots] = o.version + ":" + (await R.verify(o, data)).ok;
    }
    return res;
  });
  check("un código largo con módulos al 60 % se lee", /:true$/.test(longOk.dots) && /:true$/.test(longOk.square), JSON.stringify(longOk));
  await page.evaluate(() => window.QRS.app.commitMany("e2e-scale-back", (d) => { d.style.dotScale = 1; d.style.dots = "rounded"; }));
  await wait(1200);

  console.log("Imagen de fondo");
  await page.evaluate(() => { document.querySelector('[data-sect="color"]').open = true; });
  // Sube una foto generada (8000×6000) al campo de imagen de fondo, como haría el usuario.
  const upload = (w, h, lo, hi) => page.evaluate(async (w, h, lo, hi) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "rgb(" + lo + "," + lo + "," + (lo + 10) + ")"); g.addColorStop(1, "rgb(" + hi + "," + (hi - 20) + "," + hi + ")");
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const blob = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
    const dt = new DataTransfer();
    dt.items.add(new File([blob], "foto.jpg", { type: "image/jpeg" }));
    const input = document.querySelector("#bgImageFile");
    input.files = dt.files;
    const t0 = performance.now();
    input.dispatchEvent(new Event("change", { bubbles: true }));
    while (!window.QRS.app.doc.style.bg.image.src && performance.now() - t0 < 10000) await new Promise((r) => setTimeout(r, 50));
    return Math.round(performance.now() - t0);
  }, w, h, lo, hi);
  const ms = await upload(8000, 6000, 70, 210);
  check("una foto de 8000×6000 se carga en menos de 3 s", ms < 3000, ms + " ms");
  const bgImg = await page.evaluate(() => new Promise((res) => { const i = new Image(); i.onload = () => res(Math.max(i.naturalWidth, i.naturalHeight)); i.src = window.QRS.app.doc.style.bg.image.src; }));
  check("la imagen se reduce a 1600 px", bgImg === 1600, String(bgImg));
  await wait(2500);
  check("el SVG lleva la imagen de fondo", await page.evaluate(() => /<image[^>]+opacity="0.35"/.test(window.QRS.app.lastOut.svg)));
  check("con la foto al 35 % el código se lee", (await page.$eval(".check-item .check-title", (e) => e.textContent)) === "Se lee correctamente");
  await upload(1200, 900, 0, 60);
  await page.evaluate(() => window.QRS.app.commitMany("e2e-bg-strong", (d) => { d.style.bg.image.opacity = 0.7; }));
  await wait(1500);
  const warnBg = await page.evaluate(() => [...document.querySelectorAll(".check-item")].find((li) => /Imagen de fondo con poco contraste/.test(li.textContent)));
  check("con una foto oscura al 70 % aparece el aviso", !!warnBg);
  await page.evaluate(() => { const b = [...document.querySelectorAll(".check-item")].find((li) => /Imagen de fondo/.test(li.textContent)); b && b.querySelector(".check-fix") && b.querySelector(".check-fix").click(); });
  await wait(300);
  check("«Bajar la intensidad» la deja en 20 %", (await page.evaluate(() => window.QRS.app.doc.style.bg.image.opacity)) === 0.2);
  await page.click('[data-bind="style.bg.mode"][data-value="transparent"]');
  await wait(300);
  check("con «Sin fondo» se explica que la imagen no aplica", await page.$eval("#bgImageNote", (e) => !e.hidden));
  await page.click('[data-bind="style.bg.mode"][data-value="solid"]');
  await page.click("#bgImageRemove");
  await wait(1200);
  check("«Quitar imagen» la quita", await page.evaluate(() => !window.QRS.app.doc.style.bg.image.src));

  console.log("Logo con forma, placa y borde");
  await page.evaluate(() => { document.querySelector('[data-sect="logo"]').open = true; });
  await page.evaluate(async () => {
    const c = document.createElement("canvas"); c.width = 400; c.height = 300;
    const x = c.getContext("2d"); x.fillStyle = "#C0392B"; x.fillRect(0, 0, 400, 300);
    const blob = await new Promise((r) => c.toBlob(r, "image/png"));
    const dt = new DataTransfer(); dt.items.add(new File([blob], "logo.png", { type: "image/png" }));
    const input = document.querySelector("#logoFile"); input.files = dt.files; input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await wait(1500);
  check("al subir un logo se guarda el original", await page.evaluate(() => /^data:image\//.test(window.QRS.app.doc.logo.original)));
  await page.click('[data-bind="logo.shape"][data-value="circle"]');
  await page.evaluate(() => window.QRS.app.commitMany("e2e-logo", (d) => {
    d.logo.plate = { on: true, color: "#FFFFFF", padding: 0.1 };
    d.logo.border = { width: 0.05, color: "#2B3BD6" };
  }));
  await wait(2500);
  const logoPx = await page.evaluate(async () => {
    const src = window.QRS.app.doc.logo.src;
    const img = await window.QRS.render.loadImage(src);
    const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext("2d"); x.drawImage(img, 0, 0);
    const at = (px, py) => Array.from(x.getImageData(px, py, 1, 1).data);
    return { size: c.width, corner: at(0, 0), ring: at(256, 4), center: at(256, 256), plate: at(256, 40) };
  });
  check("el logo compuesto mide 512 px", logoPx.size === 512, String(logoPx.size));
  check("fuera del círculo es transparente", logoPx.corner[3] === 0, logoPx.corner.join(","));
  check("el borde es azul", Math.abs(logoPx.ring[0] - 43) < 20 && Math.abs(logoPx.ring[2] - 214) < 20, logoPx.ring.join(","));
  check("la placa es blanca entre el borde y la imagen", logoPx.plate.slice(0, 3).every((v) => v > 240), logoPx.plate.join(","));
  check("la imagen va en el centro", logoPx.center[0] > 180 && logoPx.center[1] < 80, logoPx.center.join(","));
  check("con logo compuesto y corrección H el código se lee", (await page.$eval(".check-item .check-title", (e) => e.textContent)) === "Se lee correctamente");
  await page.click('[data-bind="logo.shape"][data-value="original"]');
  await page.evaluate(() => window.QRS.app.commitMany("e2e-logo-plain", (d) => { d.logo.plate.on = false; d.logo.border.width = 0; }));
  await wait(800);
  check("sin forma, placa ni borde se usa la imagen original", await page.evaluate(() => window.QRS.app.doc.logo.src === window.QRS.app.doc.logo.original));
  await page.click("#logoRemove");
  await wait(800);
  check("«Quitar logo» borra también el original", await page.evaluate(() => !window.QRS.app.doc.logo.src && !window.QRS.app.doc.logo.original));

  console.log("Fuentes del marco");
  await page.evaluate(() => { document.querySelector('[data-sect="frame"]').open = true; });
  await page.evaluate(() => window.QRS.app.commitMany("e2e-frame", (d) => { d.frame.type = "label-bottom"; d.frame.text = "Escanéame ñ"; }));
  const fontIds = ["bricolage", "inter", "dm-serif", "space-mono", "caveat", "archivo-black"];
  check("hay un botón por fuente", (await page.$$('[data-bind="frame.font"]')).length === 6);
  const widths = {};
  for (const id of fontIds) {
    await page.click('[data-bind="frame.font"][data-value="' + id + '"]');
    await wait(2200);
    const r = await page.evaluate((id) => {
      const svg = window.QRS.app.lastOut.svg;
      const f = window.QRS.fonts.LIST.find((x) => x.id === id);
      return {
        faces: (svg.match(/@font-face/g) || []).length,
        family: svg.includes("font-family:'" + f.family + "'"),
        width: window.QRS.render.textWidth("Escanéame ñ", 100, f.weight, f.family),
        read: document.querySelector(".check-item .check-title").textContent
      };
    }, id);
    widths[id] = Math.round(r.width);
    check("fuente " + id + ": una sola @font-face con su familia y se lee", r.faces === 1 && r.family && r.read === "Se lee correctamente", JSON.stringify(r));
  }
  check("el ancho del texto cambia entre fuentes", new Set(Object.values(widths)).size >= 5, JSON.stringify(widths));
  await page.evaluate(() => window.QRS.app.commitMany("e2e-emoji", (d) => { d.frame.text = "Hola 👋"; }));
  await wait(1500);
  check("un emoji en el marco no rompe la vista previa", await page.evaluate(() => !!window.QRS.app.lastOut && /Hola/.test(window.QRS.app.lastOut.svg)));
  await page.evaluate(() => window.QRS.app.commitMany("e2e-frame-off", (d) => { d.frame.type = "none"; d.frame.text = "Escanéame"; d.frame.font = "bricolage"; }));
  await wait(1200);

  console.log("Marcos");
  const frameRes = await page.evaluate(async () => {
    const { render: R } = window.QRS;
    const out = {};
    for (const id of Object.keys(R.FRAMES)) {
      const d = JSON.parse(JSON.stringify(window.QRS.app.doc));
      Object.assign(d.frame, { type: id, text: "Escanéame", text2: "Mesa 4", icon: "menu" });
      const o = await R.compose(d, "https://ejemplo.com/carta");
      out[id] = (await R.verify(o, "https://ejemplo.com/carta")).ok;
    }
    return out;
  });
  check("hay 9 marcos", Object.keys(frameRes).length === 9, Object.keys(frameRes).join(","));
  for (const [id, ok] of Object.entries(frameRes)) check("marco " + id + " se lee", ok);
  check("las miniaturas de marco son códigos reales", await page.evaluate(() => [...document.querySelectorAll("#frameTiles .tile img")].length === 9));
  await page.evaluate(() => window.QRS.app.replaceDoc(Object.assign(JSON.parse(JSON.stringify(window.QRS.app.doc)), {
    type: "wifi", content: { wifi: { ssid: "Casa", password: "clave123", enc: "WPA" } }
  })));
  await page.evaluate(() => { document.querySelector('[data-sect="frame"]').open = true; });
  await page.click('#frameTiles .tile[data-value="wifi-card"]');
  await wait(2000);
  const wsvg = await page.evaluate(() => window.QRS.app.lastOut.svg);
  check("la tarjeta Wi-Fi muestra la red", wsvg.includes("Red: Casa"));
  check("la tarjeta Wi-Fi muestra la contraseña", wsvg.includes("Contraseña: clave123"));
  check("la tarjeta Wi-Fi usa «Wi-Fi gratis» como título", wsvg.includes("Wi-Fi gratis"));
  await page.click('#showPassword');
  await wait(1500);
  check("al desmarcar la casilla la contraseña desaparece", !(await page.evaluate(() => window.QRS.app.lastOut.svg)).includes("clave123"));
  check("la tarjeta Wi-Fi se lee", (await page.$eval(".check-item .check-title", (e) => e.textContent)) === "Se lee correctamente");
  await page.click('#frameTiles .tile[data-value="label-bottom"]');
  await wait(300);
  check("con «Etiqueta abajo» se puede escribir un subtítulo", await page.$eval("#frameText2", (e) => !e.closest("[hidden]")));
  check("y elegir un icono", (await page.$$('#frameIcons [data-bind="frame.icon"]')).length > 5);
  await page.click('#frameTiles .tile[data-value="none"]');
  await wait(1200);

  console.log("Exportar");
  for (const fmt of ["png", "svg", "pdf"]) {
    await page.click('[data-pref=format][data-value="' + fmt + '"]');
    await page.click("#downloadBtn");
    await wait(1500);
  }
  const files = fs.readdirSync(dl);
  for (const ext of ["png", "svg", "pdf"]) check("se descarga " + ext.toUpperCase(), files.some((f) => f.endsWith("." + ext)));

  console.log("Diseño ilegible");
  await page.click('[data-pref=format][data-value="png"]');
  await page.evaluate(() => window.QRS.app.commitMany("e2e-ilegible", (d) => {
    d.style.fill.mode = "solid"; d.style.fill.c1 = "#F5F5F5";
    d.style.bg.mode = "solid"; d.style.bg.c1 = "#FFFFFF";
  }));
  await page.$eval("#fileName", (e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, "ilegible");
  await wait(2500);
  const before = fs.readdirSync(dl).length;
  await page.click("#downloadBtn");
  await wait(800);
  const dlg = await page.evaluate(() => {
    const d = document.querySelector("#unreadableDlg");
    return d && { open: d.open, title: d.querySelector("h2").textContent, focus: document.activeElement && document.activeElement.textContent.trim() };
  });
  check("con un diseño ilegible se pide confirmación", !!(dlg && dlg.open), JSON.stringify(dlg));
  check("el diálogo dice que no se pudo leer", !!dlg && dlg.title === "Este código no se pudo leer");
  check("el botón enfocado es «Volver al diseño»", !!dlg && dlg.focus === "Volver al diseño", dlg && dlg.focus);
  check("sin confirmar no se descarga", fs.readdirSync(dl).length === before);
  await page.click("#unreadableAnyway").catch(() => {});
  await wait(1500);
  check("«Descargar igual» descarga", fs.readdirSync(dl).includes("ilegible.png"), fs.readdirSync(dl).join(","));
  await page.$eval("#fileName", (e) => { e.value = ""; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.evaluate(() => window.QRS.app.commitMany("e2e-legible", (d) => { d.style.fill.c1 = "#17212B"; }));
  await wait(1500);

  console.log("Resolución y unidades");
  await page.click('[data-pref=format][data-value="png"]');
  await page.select("#exportDpi", "300");
  await wait(200);
  check("con 300 ppp se pide el tamaño en medida física", await page.$eval("#physField", (e) => !e.hidden));
  check("con 300 ppp desaparece WebP", await page.$eval('[data-pref=format][data-value="webp"]', (e) => e.hidden));
  await page.select("#exportUnit", "cm");
  await page.click("#exportPhysical", { clickCount: 3 });
  await page.type("#exportPhysical", "5");
  await page.$eval("#fileName", (e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, "ppp300");
  await page.click("#downloadBtn");
  await wait(2500);
  const pngInfo = (() => {
    const f = path.join(dl, "ppp300.png");
    if (!fs.existsSync(f)) return null;
    const b = fs.readFileSync(f);
    const width = b.readUInt32BE(16);
    const at = b.indexOf("pHYs");
    return { width, ppm: at > 0 ? b.readUInt32BE(at + 4) : 0 };
  })();
  check("el PNG de 5 cm a 300 ppp mide 591 px", !!pngInfo && pngInfo.width === 591, JSON.stringify(pngInfo));
  check("y guarda 300 ppp (11811 px/m)", !!pngInfo && pngInfo.ppm === 11811);
  await page.select("#exportDpi", "600");
  await page.click("#exportPhysical", { clickCount: 3 });
  await page.type("#exportPhysical", "60");
  await page.$eval("#fileName", (e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, "enorme");
  await page.click("#downloadBtn");
  await wait(1500);
  check("60 cm a 600 ppp avisa «Demasiado grande»", await page.evaluate(() => [...document.querySelectorAll(".toast")].some((t) => /Demasiado grande/.test(t.textContent))));
  check("y no descarga nada", !fs.readdirSync(dl).some((f) => f.startsWith("enorme")));
  await page.select("#exportDpi", "72");
  await wait(200);
  check("en modo Pantalla vuelve WebP", await page.$eval('[data-pref=format][data-value="webp"]', (e) => !e.hidden));
  await page.$eval("#fileName", (e) => { e.value = ""; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.evaluate(() => document.querySelector("#sheetBtn").click());
  await wait(500);
  check("la hoja para imprimir usa la misma unidad", await page.$eval("#sheetUnit", (e) => e.textContent === "cm"));
  await page.keyboard.press("Escape");
  await wait(200);

  console.log("PDF con sangrado");
  await page.click('[data-pref=format][data-value="pdf"]');
  await wait(200);
  check("el PDF ofrece sangrado y marcas", await page.$eval("#bleedField", (e) => !e.hidden));
  await page.select("#exportUnit", "cm");
  await page.click("#exportPhysical", { clickCount: 3 });
  await page.type("#exportPhysical", "5");
  await page.select("#exportBleed", "3");
  await page.evaluate(() => { const c = document.querySelector("#exportMarks"); if (!c.checked) c.click(); });
  await page.$eval("#fileName", (e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, "sangrado");
  await page.click("#downloadBtn");
  await wait(2500);
  const box = (() => {
    const f = path.join(dl, "sangrado.pdf");
    if (!fs.existsSync(f)) return null;
    const m = /\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/.exec(fs.readFileSync(f, "latin1"));
    return m ? [Number(m[1]), Number(m[2])] : null;
  })();
  const expectPt = (72 * 72) / 25.4; // 72 mm = 50 + 2×3 + 2×8
  check("la página mide 72 mm (diseño + sangrado + marcas)", !!box && Math.abs(box[0] - expectPt) < 0.5 && Math.abs(box[1] - expectPt) < 0.5, JSON.stringify(box));
  await page.evaluate(() => window.QRS.app.commitMany("e2e-transp", (d) => { d.style.bg.mode = "transparent"; d.frame.type = "none"; }));
  await wait(400);
  check("sin fondo el sangrado se desactiva con una nota", await page.evaluate(() => document.querySelector("#exportBleed").disabled && !document.querySelector("#bleedNote").hidden));
  await page.evaluate(() => window.QRS.app.commitMany("e2e-solid", (d) => { d.style.bg.mode = "solid"; }));
  await page.select("#exportBleed", "0");
  await page.$eval("#fileName", (e) => { e.value = ""; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.click('[data-pref=format][data-value="png"]');
  await wait(800);

  console.log("EPS");
  await page.click('[data-pref=format][data-value="eps"]');
  await page.select("#exportUnit", "cm");
  await page.click("#exportPhysical", { clickCount: 3 });
  await page.type("#exportPhysical", "5");
  await page.$eval("#fileName", (e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, "prueba-eps");
  await page.click("#downloadBtn");
  await wait(4000);
  const epsFile = path.join(dl, "prueba-eps.eps");
  const epsSrc = fs.existsSync(epsFile) ? fs.readFileSync(epsFile, "latin1") : "";
  check("se descarga EPS", !!epsSrc);
  check("el EPS empieza con la cabecera EPSF-3.0", epsSrc.startsWith("%!PS-Adobe-3.0 EPSF-3.0"));
  check("el EPS de 5 cm mide 142 pt", /%%BoundingBox: 0 0 142 142/.test(epsSrc), (/%%BoundingBox:[^\n]*/.exec(epsSrc) || [""])[0]);
  await page.$eval("#fileName", (e) => { e.value = ""; e.dispatchEvent(new Event("input", { bubbles: true })); });
  await page.click('[data-pref=format][data-value="png"]');

  // Cada diseño se convierte a EPS, se dibuja con un intérprete mínimo y se lee con jsQR.
  await page.addScriptTag({ url: BASE + "tests/e2e/ps-mini.js" });
  const epsCases = await page.evaluate(async () => {
    const { render: R, app: A, defaults: DF } = window.QRS;
    const data = "https://ejemplo.com/carta";
    const base = () => JSON.parse(JSON.stringify(A.DEFAULT_DOC));
    const cases = DF.PRESETS.map((p) => { const d = base(); A.mergeDeep(d.style, JSON.parse(JSON.stringify(p.style))); A.mergeDeep(d.frame, JSON.parse(JSON.stringify(p.frame))); return ["estilo " + p.name, d]; });
    const extra = (name, fn) => { const d = base(); fn(d); cases.push([name, d]); };
    extra("marco con texto e icono", (d) => Object.assign(d.frame, { type: "label-bottom", text: "Ver la carta", text2: "Mesa 4", icon: "menu", font: "dm-serif" }));
    extra("degradado de 4 colores", (d) => Object.assign(d.style.fill, { mode: "linear", angle: 30, stops: [{ offset: 0, color: "#17212B" }, { offset: 0.33, color: "#2B3BD6" }, { offset: 0.66, color: "#7A1E3A" }, { offset: 1, color: "#1F5135" }] }));
    extra("logo", (d) => { d.logo.src = d.logo.original = window.QRS.icons.logoDataUrl("wifi", "#17212B", "#FFFFFF"); d.style.ecc = "H"; });
    extra("tarjeta Wi-Fi", (d) => { d.type = "wifi"; d.content.wifi = { ssid: "Casa", password: "clave", enc: "WPA" }; Object.assign(d.frame, { type: "wifi-card", text: "Wi-Fi gratis", icon: "wifi" }); });
    extra("texto con emoji", (d) => Object.assign(d.frame, { type: "label-bottom", text: "Hola 👋" }));
    extra("módulos al 60 %", (d) => { d.style.dots = "dots"; d.style.dotScale = 0.6; });
    const res = [];
    for (const [name, d] of cases) {
      try {
        const o = await R.compose(d, data);
        const eps = await A.epsText(o, d, "prueba");
        // Como la prueba de lectura de la app: varios tamaños (jsQR es sensible a la escala con puntos).
        let ok = false, errors = [];
        for (const px of [800, 560, 480, 400, 336, 240, 624, 1040]) {
          const rr = window.psMini.render(eps, px);
          errors = rr.errors;
          const ctx = rr.canvas.getContext("2d");
          const img = ctx.getImageData(0, 0, rr.canvas.width, rr.canvas.height);
          const r = jsQR(img.data, rr.canvas.width, rr.canvas.height, { inversionAttempts: "attemptBoth" });
          if (r && r.data === data) { ok = true; break; }
        }
        res.push({ name, ok, errors, kb: Math.round(eps.length / 1024), eps: name === "marco con texto e icono" || name === "estilo Océano" ? eps : null });
      } catch (e) { res.push({ name, ok: false, errors: [String(e && e.message || e)] }); }
    }
    return res;
  });
  for (const c of epsCases) check("EPS " + c.name + " se lee (" + c.kb + " KB)", c.ok && !c.errors.length, c.errors.join(","));
  // Con Ghostscript (en CI siempre; en local si está instalado) se valida el archivo de verdad.
  const gs = [process.env.GS_PATH, "gs", "gswin64c"].find((g) => { try { return g && require("child_process").spawnSync(g, ["--version"]).status === 0; } catch (_) { return false; } });
  if (!gs) console.log("  · EPS: Ghostscript no encontrado, prueba con Ghostscript omitida");
  else {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qrs-eps-"));
    const fileList = [["descargado", epsSrc], ...epsCases.filter((c) => c.eps).map((c) => [c.name, c.eps])];
    for (const [name, src] of fileList) {
      const inF = path.join(tmp, "in.eps"), outF = path.join(tmp, "out.png");
      fs.writeFileSync(inF, src, "latin1");
      const r = require("child_process").spawnSync(gs, ["-q", "-dSAFER", "-dBATCH", "-dNOPAUSE", "-dEPSCrop", "-sDEVICE=png16m", "-r300", "-o", outF, inF]);
      const okPng = r.status === 0 && fs.existsSync(outF);
      let read = false;
      if (okPng) {
        read = await page.evaluate(async (b64) => {
          const img = await window.QRS.render.loadImage("data:image/png;base64," + b64);
          const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
          const x = c.getContext("2d"); x.drawImage(img, 0, 0);
          const res = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
          return !!res;
        }, fs.readFileSync(outF).toString("base64"));
      }
      check("Ghostscript abre y lee el EPS " + name, okPng && read, String(r.stderr || "").slice(0, 200));
    }
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  console.log("Lote con columnas");
  await page.evaluate(() => document.querySelector("#batchBtn").click());
  await wait(400);
  await page.click('[data-batch-mode="csv"]');
  await page.select("#batchType", "wifi");
  const csv = "\uFEFFNombre de la red;CONTRASEÑA;Seguridad;Archivo\nCasa;clave1;WPA;casa\nOficina;;WPA;oficina\nLibre;;Sin contraseña;libre\n";
  await page.evaluate((t) => { const a = document.querySelector("#batchCsv"); a.value = t; a.dispatchEvent(new Event("input", { bubbles: true })); }, csv);
  await wait(400);
  const mapSel = await page.$$eval("#batchMap select", (ss) => ss.map((s) => s.value));
  check("las columnas se asignan solas", JSON.stringify(mapSel) === JSON.stringify(["ssid", "password", "enc", "_name"]), JSON.stringify(mapSel));
  check("el resumen cuenta listos y errores", /2 códigos listos, 1 fila con errores/.test(await page.$eval("#batchSummary", (e) => e.textContent)), await page.$eval("#batchSummary", (e) => e.textContent));
  check("se lista el error de la fila 3 de la hoja", /Fila 3: .*contraseña/i.test(await page.$eval("#batchErrors", (e) => e.textContent)));
  check("hay formato EPS en el lote", !!(await page.$('[data-batch-fmt="eps"]')));
  check("hay plantilla CSV", !!(await page.$("#batchTemplate")));
  await page.click("#batchRun");
  await wait(5000);
  const zipFile = path.join(dl, "codigos-qr.zip");
  const entries = (() => {
    if (!fs.existsSync(zipFile)) return [];
    const b = fs.readFileSync(zipFile), out = [];
    for (let i = 0; i + 30 < b.length && b.readUInt32LE(i) === 0x04034b50;) {
      const size = b.readUInt32LE(i + 18), nlen = b.readUInt16LE(i + 26), xlen = b.readUInt16LE(i + 28);
      const name = b.toString("utf8", i + 30, i + 30 + nlen);
      out.push({ name, data: b.subarray(i + 30 + nlen + xlen, i + 30 + nlen + xlen + size).toString("base64") });
      i += 30 + nlen + xlen + size;
    }
    return out;
  })();
  check("el ZIP trae 2 PNG con su nombre", JSON.stringify(entries.map((e) => e.name).sort()) === JSON.stringify(["casa.png", "libre.png"]), entries.map((e) => e.name).join(","));
  const decoded = await page.evaluate(async (list) => {
    const out = [];
    for (const e of list) {
      const img = await window.QRS.render.loadImage("data:image/png;base64," + e.data);
      for (const w of [img.naturalWidth, 600, 400]) {
        const c = document.createElement("canvas"); c.width = c.height = w;
        const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, w); x.drawImage(img, 0, 0, w, w);
        const r = jsQR(x.getImageData(0, 0, w, w).data, w, w);
        if (r) { out.push(r.data); break; }
      }
    }
    return out;
  }, entries);
  check("cada PNG se lee como su Wi-Fi", decoded.length === 2 && decoded.every((t) => /^WIFI:/.test(t)) && decoded.some((t) => /S:Casa;P:clave1/.test(t)), JSON.stringify(decoded));
  await page.keyboard.press("Escape");
  await wait(200);

  console.log("Enlaces de entrada");
  await page.goto(BASE + "?enlace=" + encodeURIComponent("https://wa.me/5215512345678"), { waitUntil: "networkidle0" });
  await wait(800);
  check("contenido compartido abre WhatsApp", await page.evaluate(() => window.QRS.app.doc.type === "whatsapp"));
  await page.goto(BASE + "?texto=" + encodeURIComponent("Mira esto (https://ejemplo.com/a)."), { waitUntil: "networkidle0" });
  await wait(800);
  check("texto compartido usa el enlace sin la puntuación final", await page.evaluate(() => window.QRS.app.doc.content.url && window.QRS.app.doc.content.url.url === "https://ejemplo.com/a"));
  await page.goto(BASE + "?accion=leer", { waitUntil: "networkidle0" });
  await wait(500);
  check("?accion=leer abre el lector", await page.$eval("#readDlg", (d) => d.open));

  console.log("Pantallas");
  const sizes = [[1920, 1080], [1366, 768], [1024, 768], [820, 1180], [768, 1024], [700, 900], [600, 900], [390, 844], [360, 740], [320, 640]];
  for (const [w, h] of sizes) {
    await page.setViewport({ width: w, height: h });
    await wait(300);
    // Se quita la defensa overflow-x: clip para medir el desborde real.
    const over = await page.evaluate(() => {
      document.body.style.overflowX = "visible";
      const o = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      document.body.style.overflowX = "";
      return o;
    });
    check(w + "×" + h + " sin desbordes", over <= 0, over > 0 ? over + " px de más" : "");
  }
  await page.setViewport({ width: 360, height: 740 });
  for (const id of ["#libraryBtn", "#batchBtn", "#sheetBtn", "#readBtn"]) {
    await page.evaluate((s) => document.querySelector(s).click(), id);
    await wait(500);
    const fit = await page.evaluate(() => { const d = document.querySelector("dialog[open]"); if (!d) return "sin diálogo"; const r = d.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && d.scrollWidth <= d.clientWidth ? "" : Math.round(r.left) + ".." + Math.round(r.right); });
    check("diálogo " + id.slice(1) + " cabe en 360 px", fit === "", fit);
    await page.keyboard.press("Escape");
    await wait(200);
  }

  console.log("Sin conexión");
  // La app no registra el service worker en localhost; aquí se sirve como «qrs.test», tratado como origen seguro.
  const offDir = fs.mkdtempSync(path.join(os.tmpdir(), "qrs-off-"));
  const offDl = fs.mkdtempSync(path.join(os.tmpdir(), "qrs-offdl-"));
  const OFF = "http://qrs.test:" + PORT + "/";
  const ob = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--no-sandbox", "--user-data-dir=" + offDir,
    "--host-resolver-rules=MAP qrs.test 127.0.0.1", "--unsafely-treat-insecure-origin-as-secure=http://qrs.test:" + PORT] });
  const op = await ob.newPage();
  op.on("pageerror", (e) => errors.push("sin conexión: " + e.message));
  await (await op.target().createCDPSession()).send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: offDl });
  await op.setViewport({ width: 1440, height: 900 });
  await op.goto(OFF, { waitUntil: "networkidle0" });
  const swReady = await op.evaluate(async () => {
    if (!("serviceWorker" in navigator)) return "sin serviceWorker";
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 10000))]);
    if (!reg) return "no se registró";
    for (let i = 0; i < 60; i++) {
      const keys = await caches.keys();
      if (keys.length) { const c = await caches.open(keys[0]); if (await c.match("./fonts/caveat-700.woff2")) return "ok"; }
      await new Promise((r) => setTimeout(r, 250));
    }
    return "sin caché";
  });
  check("el service worker guarda la app y las fuentes", swReady === "ok", swReady);
  await op.setOfflineMode(true);
  await op.reload({ waitUntil: "domcontentloaded" });
  await wait(3000);
  check("sin conexión la app carga", await op.evaluate(() => !!(window.QRS && window.QRS.app && window.QRS.app.lastOut)));
  await op.evaluate(() => window.QRS.app.commitMany("e2e-offline", (d) => { d.frame.type = "label-bottom"; d.frame.text = "Sin red"; d.frame.font = "caveat"; }));
  await wait(2500);
  check("sin conexión se puede cambiar a una fuente guardada", await op.evaluate(() => window.QRS.app.lastOut.svg.includes("QRS Caveat") && !window.QRS.app.lastOut.fontFallback));
  // Guarda cada aviso en cuanto aparece (desaparecen a los pocos segundos).
  await op.evaluate(() => { window.__avisos = []; new MutationObserver((rs) => rs.forEach((r) => r.addedNodes.forEach((n) => n.textContent && window.__avisos.push(n.textContent)))).observe(document.querySelector("#toasts"), { childList: true }); });
  for (const fmt of ["png", "svg", "pdf"]) {
    await op.click('[data-pref=format][data-value="' + fmt + '"]');
    // El nombre se pone directamente: el triple clic a veces no selecciona el texto anterior.
    await op.$eval("#fileName", (e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, "offline-" + fmt);
    await op.click("#downloadBtn");
    // Espera a que aparezca el archivo (la primera descarga sin conexión puede tardar más).
    const offFile = path.join(offDl, "offline-" + fmt + "." + fmt);
    for (let t = 0; t < 50 && !fs.existsSync(offFile); t++) await wait(200);
    check("sin conexión se descarga " + fmt.toUpperCase(), fs.existsSync(offFile), fs.existsSync(offFile) ? "" : await op.evaluate(() => window.__avisos.join(" | ") + " · diálogo abierto: " + !!document.querySelector("dialog[open]")));
  }
  await ob.close();
  fs.rmSync(offDir, { recursive: true, force: true });
  fs.rmSync(offDl, { recursive: true, force: true });

  console.log("Correcciones de la revisión");
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(BASE, { waitUntil: "networkidle0" });
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("qrstudio.idioma", "es"); }); // clear() también borra el idioma
  await page.reload({ waitUntil: "networkidle0" });
  await wait(1200);
  // 1. El icono del logo sigue el color de los módulos.
  await page.evaluate(() => { document.querySelector('[data-sect="logo"]').open = true; });
  await page.click('.icon-pick[data-icon-name="wifi"]');
  await wait(1200);
  await page.evaluate(() => window.QRS.app.commitMany("e2e-icon-color", (d) => { d.style.fill.c1 = "#B3124F"; }));
  await wait(1500);
  check("el icono del logo cambia con el color de los módulos", await page.evaluate(() => decodeURIComponent(window.QRS.app.doc.logo.src).includes("#B3124F")));
  await page.click("#logoRemove");
  await wait(600);
  // 2. Con silueta circular no se ofrece el tamaño de módulo.
  await page.evaluate(() => window.QRS.app.commitMany("e2e-circle", (d) => { d.style.shape = "circle"; d.style.dots = "dots"; d.style.dotScale = 0.6; }));
  await wait(1500);
  check("con silueta circular el tamaño de módulo se desactiva", await page.evaluate(() => document.querySelector("#dotScale").disabled && /circular/i.test(document.querySelector("#dotScaleNote").textContent)));
  const lecturaCircular = await page.$eval(".check-item .check-title", (e) => e.textContent);
  check("y se lee", lecturaCircular === "Se lee correctamente", lecturaCircular);
  await page.evaluate(() => window.QRS.app.commitMany("e2e-square", (d) => { d.style.shape = "square"; d.style.dotScale = 1; d.style.dots = "rounded"; }));
  await wait(1000);
  // 4. EPS: la imagen de fondo deja ver el degradado.
  await page.addScriptTag({ url: BASE + "tests/e2e/ps-mini.js" });
  const gradPx = await page.evaluate(async () => {
    const { render: R, app: A } = window.QRS;
    const d = JSON.parse(JSON.stringify(A.DEFAULT_DOC));
    d.style.bg = Object.assign(d.style.bg, { mode: "linear", angle: 0, radius: 0, stops: [{ offset: 0, color: "#FF0000" }, { offset: 1, color: "#0000FF" }] });
    const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#808080"; x.fillRect(0, 0, 64, 64);
    d.style.bg.image = { src: c.toDataURL("image/png"), opacity: 0.35 };
    const o = await R.compose(d, "https://ejemplo.com");
    const { canvas } = window.psMini.render(await A.epsText(o, d, "x"), 400);
    const at = (px, py) => Array.from(canvas.getContext("2d").getImageData(px, py, 1, 1).data.slice(0, 3));
    return { left: at(4, 200), right: at(395, 200) };
  });
  check("EPS: la imagen de fondo deja ver el degradado", gradPx.left[0] > 150 && gradPx.left[2] < 120 && gradPx.right[2] > 150 && gradPx.right[0] < 120, JSON.stringify(gradPx));
  // 7. Un fallo al crear la imagen muestra su causa, no «Demasiado grande».
  const errsBefore = errors.length;
  await page.evaluate(() => { window.__raster = window.QRS.render.rasterize; window.QRS.render.rasterize = async () => { throw new Error("Fallo de prueba al dibujar"); }; });
  await page.click('[data-pref=format][data-value="png"]');
  await page.select("#exportDpi", "72");
  await page.click("#downloadBtn");
  await wait(800);
  const toasts = await page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent).join(" | "));
  check("un fallo al dibujar muestra su causa", /Fallo de prueba al dibujar/.test(toasts) && !/Demasiado grande/.test(toasts), toasts);
  await page.evaluate(() => { window.QRS.render.rasterize = window.__raster; });
  errors.splice(errsBefore); // el error provocado a propósito se registra en consola, como debe
  // 8. Compartir usa un tamaño de pantalla aunque la descarga esté a 600 ppp y 30 cm.
  await page.evaluate(() => {
    window.__shared = null;
    navigator.canShare = () => true;
    navigator.share = async (o) => { window.__shared = o.files[0]; };
  });
  await page.select("#exportDpi", "600");
  await page.select("#exportUnit", "cm");
  await page.click("#exportPhysical", { clickCount: 3 });
  await page.type("#exportPhysical", "30");
  await page.evaluate(() => document.querySelector("#shareBtn").click());
  await wait(1500);
  const shared = await page.evaluate(async () => {
    const f = window.__shared; if (!f) return null;
    const img = await window.QRS.render.loadImage(URL.createObjectURL(f));
    return img.naturalWidth;
  });
  check("compartir funciona con ajustes de imprenta y usa 1024 px", shared === 1024, String(shared));
  await page.select("#exportDpi", "72");

  console.log("Texto del marco y cambio de idioma");
  // Lo que escribe el usuario no se toca, aunque coincida con una frase propuesta en otro idioma.
  await page.evaluate(() => window.QRS.app.commitMany("e2e-marco", (d) => { d.frame.type = "label-bottom"; d.frame.text = "Scan me"; }));
  await wait(900); // se guarda en localStorage con un pequeño retraso
  await page.evaluate(() => localStorage.setItem("qrstudio.idioma", "es"));
  await page.reload({ waitUntil: "networkidle0" });
  await wait(1200);
  check("con la interfaz en español, «Scan me» escrito por el usuario se conserva", (await page.evaluate(() => window.QRS.app.doc.frame.text)) === "Scan me");
  await page.evaluate(() => window.QRS.i18n.setLang("fr"));
  await wait(400);
  check("y sigue igual al cambiar la interfaz al francés", (await page.evaluate(() => window.QRS.app.doc.frame.text)) === "Scan me", await page.evaluate(() => window.QRS.app.doc.frame.text));
  await page.evaluate(() => window.QRS.i18n.setLang("es"));
  await wait(400);
  // La frase propuesta sí sigue al idioma de la interfaz, en los dos sentidos.
  await page.evaluate(() => window.QRS.app.commitMany("e2e-marco2", (d) => { d.frame.text = "Escanéame"; }));
  await page.evaluate(() => window.QRS.i18n.setLang("en"));
  await wait(400);
  check("la frase propuesta pasa al inglés", (await page.evaluate(() => window.QRS.app.doc.frame.text)) === "Scan me");
  await page.evaluate(() => window.QRS.i18n.setLang("es"));
  await wait(400);
  check("y vuelve al español", (await page.evaluate(() => window.QRS.app.doc.frame.text)) === "Escanéame");
  await page.evaluate(() => window.QRS.app.commitMany("e2e-marco3", (d) => { d.frame.type = "none"; }));
  await wait(500);

  console.log("Seguridad y errores");
  const csp = await page.evaluate(() => window.__csp || []);
  check("ninguna violación de la política de seguridad", !csp.length, csp.join(", "));
  check("sin errores en la consola", !errors.length, errors.slice(0, 3).join(" | "));

  await browser.close();
  server.close();
  fs.rmSync(dl, { recursive: true, force: true });
  console.log(failures ? "\n" + failures + " comprobaciones fallaron" : "\nTodo correcto");
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
