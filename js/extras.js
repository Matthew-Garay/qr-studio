// QR Studio — funciones extra: leer códigos, hoja para imprimir, mis estilos,
// colores del logo y enlace del diseño. Se apoya en la API interna de app.js (QRS.app).
(function () {
  "use strict";

  const { app: A, render: R, parse: P, sheet: SH, share: SC, palette: PAL, encode: E, checks: C } = window.QRS;
  const tr = (...args) => window.QRS.i18n.t(...args);
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const PUBLIC_URL = "https://matthew-garay.github.io/qr-studio/";
  const SAMPLE = "https://qr.studio/muestra";

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("No se pudo abrir la imagen."));
      img.src = src;
    });
  }
  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = () => reject(fr.error);
      fr.readAsDataURL(file);
    });
  }

  // =====================================================================
  // LEER UN CÓDIGO
  // =====================================================================
  let camStream = null, camLoop = 0, lastRead = null;

  function decodeCanvas(canvas, invert) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const d = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const res = jsQR(d.data, d.width, d.height, { inversionAttempts: invert ? "attemptBoth" : "dontInvert" });
    if (!res) return null;
    try { return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(res.binaryData)); } catch (_) { return res.data; }
  }

  async function readImage(file) {
    if (!file || !/^image\//.test(file.type)) { showReadError("Ese archivo no es una imagen."); return; }
    stopCamera();
    try {
      const img = await loadImage(await fileToDataUrl(file));
      // Se prueba a varios tamaños: según el estilo y la foto, el lector acierta a una escala u otra.
      const big = Math.max(img.naturalWidth, img.naturalHeight);
      const sizes = [1200, 900, 700, 520, 380].map((m) => Math.min(big, m)).filter((m, i, a) => a.indexOf(m) === i);
      for (const max of sizes) {
        const s = max / big;
        const text = R.decodeImage(img, Math.max(1, Math.round(img.naturalWidth * s)), Math.max(1, Math.round(img.naturalHeight * s)));
        if (text != null) { showReadResult(text); return; }
      }
      showReadError("No encontramos un código QR en la imagen. Prueba con una foto más nítida y de frente.");
    } catch (e) {
      showReadError(e.message);
    }
  }

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showReadError("Este navegador no permite usar la cámara aquí. Sube una foto del código.");
      return;
    }
    hideRead();
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } }, audio: false });
    } catch (e) {
      showReadError(e && e.name === "NotAllowedError" ? "No hay permiso para usar la cámara. Actívalo en el navegador o sube una foto." : "No se encontró una cámara disponible. Sube una foto del código.");
      return;
    }
    const video = $("#camVideo");
    video.srcObject = camStream;
    $("#camBox").hidden = false;
    $("#camBtn span:last-child").textContent = "Detener cámara";
    await video.play().catch(() => {});
    const canvas = document.createElement("canvas");
    const tick = () => {
      if (!camStream) return;
      if (video.readyState >= 2 && video.videoWidth) {
        const s = Math.min(1, 720 / video.videoWidth);
        canvas.width = Math.round(video.videoWidth * s);
        canvas.height = Math.round(video.videoHeight * s);
        canvas.getContext("2d", { willReadFrequently: true }).drawImage(video, 0, 0, canvas.width, canvas.height);
        const text = decodeCanvas(canvas, false);
        if (text != null) { stopCamera(); showReadResult(text); return; }
      }
      camLoop = requestAnimationFrame(tick);
    };
    camLoop = requestAnimationFrame(tick);
  }

  function stopCamera() {
    cancelAnimationFrame(camLoop);
    if (camStream) camStream.getTracks().forEach((t) => t.stop());
    camStream = null;
    $("#camVideo").srcObject = null;
    $("#camBox").hidden = true;
    $("#camBtn span:last-child").textContent = "Usar la cámara";
  }

  function hideRead() {
    $("#readError").hidden = true;
    $("#readResult").hidden = true;
  }
  function showReadError(msg) {
    hideRead();
    $("#readError").textContent = msg;
    $("#readError").hidden = false;
  }
  function showReadResult(text) {
    hideRead();
    lastRead = P.parseQrText(text);
    const type = E.TYPES[lastRead.type];
    $("#readType").textContent = tr("Contenido: {0}", type ? tr(type.label) : tr("Texto"));
    $("#readText").textContent = text;
    const open = $("#readOpen");
    const isWeb = /^https?:\/\//i.test(text.trim());
    open.hidden = !isWeb;
    if (isWeb) open.href = text.trim();
    $("#readResult").hidden = false;
    $("#readEdit").focus();
  }

  function editRead() {
    if (!lastRead) return;
    const d = A.clone(A.doc);
    d.type = lastRead.type;
    d.content[lastRead.type] = Object.assign({}, (E.TYPES[lastRead.type].defaults || {}), lastRead.fields);
    A.replaceDoc(d, "read");
    $("#readDlg").close();
    A.toast("Código cargado en el estudio. Ctrl+Z para volver a lo anterior.");
  }

  function wireReader() {
    $("#readBtn").addEventListener("click", () => { hideRead(); $("#readDlg").showModal(); });
    $("#readFile").addEventListener("change", (e) => { readImage(e.target.files[0]); e.target.value = ""; });
    $("#camBtn").addEventListener("click", () => (camStream ? stopCamera() : startCamera()));
    $("#readDlg").addEventListener("close", stopCamera);
    $("#readEdit").addEventListener("click", editRead);
    $("#readCopy").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText($("#readText").textContent); A.toast("Texto copiado"); }
      catch (_) { A.toast("No se pudo copiar el texto.", { error: true }); }
    });
    A.hooks.readImage = readImage;
  }

  // =====================================================================
  // HOJA PARA IMPRIMIR
  // =====================================================================
  const sheetState = { page: "a4", copiesTouched: false };

  function sheetLayout() {
    const out = A.lastOut;
    const sizeMm = Math.min(190, Math.max(15, window.QRS.units.toMm(Number($("#sheetSize").value) || 5, A.prefs.unit)));
    const gapMm = Math.min(30, Math.max(0, Number($("#sheetGap").value) || 0));
    const full = SH.layoutSheet({ page: sheetState.page, sizeMm, gapMm, marginMm: 10, aspect: out.height / out.width });
    const copiesInput = $("#sheetCopies");
    if (!sheetState.copiesTouched || Number(copiesInput.value) > full.capacity) copiesInput.value = full.capacity;
    copiesInput.max = full.capacity;
    const copies = Math.max(0, Math.min(full.capacity, Number(copiesInput.value) || 0));
    return SH.layoutSheet({ page: sheetState.page, sizeMm, gapMm, marginMm: 10, aspect: out.height / out.width, copies });
  }

  function drawSheetPreview() {
    if (!A.lastOut) return;
    const L = sheetLayout();
    $("#sheetCap").textContent = tr("de {0} que caben", L.capacity);
    const svg = $("#sheetPreview");
    svg.setAttribute("viewBox", "0 0 " + L.pageW + " " + L.pageH);
    const href = R.svgDataUrl(A.lastOut.svg);
    const marks = $("#sheetMarks").checked;
    let s = '<rect width="' + L.pageW + '" height="' + L.pageH + '" fill="#fff"/>';
    for (const it of L.items) {
      s += '<image href="' + href + '" x="' + it.x + '" y="' + it.y + '" width="' + it.w + '" height="' + it.h + '"/>';
      if (marks) s += cutMarksSvg(it);
    }
    if (!L.items.length) s += '<text x="' + L.pageW / 2 + '" y="' + L.pageH / 2 + '" text-anchor="middle" font-size="9" fill="#55626d">No cabe en la página</text>';
    svg.innerHTML = s;
    $("#sheetRun").disabled = !L.items.length;
  }

  function cutMarks(it) {
    const o = 1.2, len = 3.5, lines = [];
    for (const [x, sx] of [[it.x, -1], [it.x + it.w, 1]]) {
      for (const [y, sy] of [[it.y, -1], [it.y + it.h, 1]]) {
        lines.push([x + sx * o, y, x + sx * (o + len), y]);
        lines.push([x, y + sy * o, x, y + sy * (o + len)]);
      }
    }
    return lines;
  }
  const cutMarksSvg = (it) => cutMarks(it).map(([a, b, c, d]) => '<line x1="' + a + '" y1="' + b + '" x2="' + c + '" y2="' + d + '" stroke="#8a96a0" stroke-width=".25"/>').join("");

  async function openSheet() {
    if (!(await A.requireCode()) || !(await A.confirmReadable())) return;
    sheetState.copiesTouched = false;
    // La hoja usa la misma unidad que el panel de descarga.
    const U = window.QRS.units, unit = A.prefs.unit;
    if ($("#sheetUnit").textContent !== unit) {
      const mm = U.toMm(Number($("#sheetSize").value) || 5, $("#sheetUnit").textContent);
      $("#sheetUnit").textContent = unit;
      $("#sheetSize").value = Math.round(U.fromMm(mm, unit) * 100) / 100;
    }
    drawSheetPreview();
    $("#sheetDlg").showModal();
  }

  async function runSheet() {
    const out = A.lastOut;
    if (!out || !window.jspdf) { A.toast("El módulo de PDF aún se está cargando. Inténtalo de nuevo.", { error: true }); return; }
    const L = sheetLayout();
    if (!L.items.length) return;
    const btn = $("#sheetRun");
    btn.disabled = true;
    try {
      const px = Math.min(3000, Math.max(500, Math.round((L.items[0].w / 25.4) * 300)));
      const canvas = await R.rasterize(out, px, null);
      const png = canvas.toDataURL("image/png");
      const pdf = new window.jspdf.jsPDF({ unit: "mm", format: sheetState.page, orientation: "portrait" });
      pdf.setProperties({ title: window.QRS.i18n.t("{0} (hoja)", A.fileBase()), creator: "QR Studio" });
      pdf.setDrawColor(138, 150, 160);
      pdf.setLineWidth(0.2);
      for (const it of L.items) {
        pdf.addImage(png, "PNG", it.x, it.y, it.w, it.h, "qr", "FAST");
        if ($("#sheetMarks").checked) for (const [a, b, c, d] of cutMarks(it)) pdf.line(a, b, c, d);
      }
      A.downloadBlob(pdf.output("blob"), A.fileBase() + "-hoja.pdf");
      A.toast(tr("Hoja con {0} copias descargada", L.items.length));
      $("#sheetDlg").close();
    } catch (e) {
      console.error(e);
      A.toast("No se pudo crear la hoja.", { error: true });
    } finally { btn.disabled = false; }
  }

  function wireSheet() {
    $("#sheetBtn").addEventListener("click", openSheet);
    $$("[data-sheet-page]").forEach((b) => b.addEventListener("click", () => {
      sheetState.page = b.dataset.sheetPage;
      $$("[data-sheet-page]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      drawSheetPreview();
    }));
    $$("[data-sheet-size]").forEach((b) => b.addEventListener("click", () => {
      // Las plantillas están en cm; el campo usa la unidad elegida (cm, mm o in).
      const U = window.QRS.units;
      $("#sheetSize").value = Math.round(U.fromMm(Number(b.dataset.sheetSize) * 10, $("#sheetUnit").textContent) * 100) / 100;
      $$("[data-sheet-size]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      drawSheetPreview();
    }));
    $("#sheetSize").addEventListener("input", () => {
      const mm = window.QRS.units.toMm(Number($("#sheetSize").value), $("#sheetUnit").textContent);
      $$("[data-sheet-size]").forEach((x) => x.setAttribute("aria-pressed", String(Math.abs(Number(x.dataset.sheetSize) * 10 - mm) < 0.5)));
      drawSheetPreview();
    });
    $("#sheetGap").addEventListener("input", drawSheetPreview);
    $("#sheetMarks").addEventListener("change", drawSheetPreview);
    $("#sheetCopies").addEventListener("input", () => { sheetState.copiesTouched = true; drawSheetPreview(); });
    $("#sheetRun").addEventListener("click", runSheet);
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "p" && !document.querySelector("dialog[open]")) {
        e.preventDefault();
        openSheet();
      }
    });
  }

  // =====================================================================
  // MIS ESTILOS
  // =====================================================================
  const STYLES_KEY = "qrstudio.estilos.v1";
  let myStyles = (() => {
    const raw = A.store.get(STYLES_KEY, []);
    if (!Array.isArray(raw)) return [];
    // Cada estilo se limpia como un documento completo; solo se usan estilo, marco y logo.
    return raw.filter((s) => s && s.id && s.doc).map((s) => ({ id: String(s.id).slice(0, 40), doc: S().sanitizeDoc(s.doc, A.DEFAULT_DOC, Object.keys(E.TYPES)) }));
  })();
  function S() { return window.QRS.sanitize; }

  function styleDoc(src) {
    const d = A.clone(A.DEFAULT_DOC);
    d.style = A.clone(src.style);
    d.logo = A.clone(src.logo);
    d.frame = A.clone(src.frame);
    return d;
  }

  function renderMyStyles() {
    const box = $("#myStyles");
    box.innerHTML = "";
    $("#myStylesTitle").hidden = !myStyles.length;
    myStyles.forEach((s, i) => {
      const wrap = document.createElement("div");
      wrap.className = "my-style";
      const b = document.createElement("button");
      b.type = "button";
      b.className = "preset";
      b.innerHTML = '<img alt=""><span></span>';
      $("span", b).textContent = tr("Estilo {0}", i + 1);
      b.addEventListener("click", () => {
        A.commitMany("my-style", (d) => {
          d.style = A.clone(s.doc.style);
          d.logo = A.clone(s.doc.logo);
          d.frame = Object.assign(A.clone(s.doc.frame), { text: d.frame.text || s.doc.frame.text });
        });
        A.toast(tr("Estilo {0} aplicado", i + 1));
      });
      const del = document.createElement("button");
      del.type = "button";
      del.className = "my-style-del";
      del.setAttribute("aria-label", window.QRS.i18n.t("Borrar estilo {0}", i + 1));
      del.title = "Borrar";
      del.innerHTML = window.QRS.icons.svg("close");
      del.addEventListener("click", () => {
        const removed = myStyles.splice(i, 1)[0];
        persistStyles();
        renderMyStyles();
        A.toast("Estilo borrado", { action: { label: "Deshacer", run: () => { myStyles.splice(i, 0, removed); persistStyles(); renderMyStyles(); } } });
      });
      wrap.append(b, del);
      box.appendChild(wrap);
      const d = styleDoc(s.doc);
      d.style.quiet = 2;
      R.compose(d, SAMPLE).then((out) => { $("img", b).src = R.svgDataUrl(out.svg); }).catch(() => {});
    });
  }
  function persistStyles() {
    if (!A.store.set(STYLES_KEY, myStyles)) A.toast("No hay espacio para guardar más estilos.", { error: true });
  }
  function saveCurrentStyle() {
    if (myStyles.length >= 12) { A.toast("Puedes guardar hasta 12 estilos. Borra alguno para guardar otro.", { error: true }); return; }
    myStyles.push({ id: Date.now().toString(36), doc: styleDoc(A.doc) });
    persistStyles();
    renderMyStyles();
    A.toast("Estilo guardado en «Mis estilos»");
  }

  // =====================================================================
  // COLORES DEL LOGO
  // =====================================================================
  let paletteFor = null;
  async function updateLogoPalette() {
    const logo = A.doc.logo;
    const src = logo.original && !logo.icon ? logo.original : "";
    if (src === paletteFor) return;
    paletteFor = src;
    const box = $("#logoPalette");
    if (!src) { $("#logoPaletteBox").hidden = true; return; }
    try {
      const img = await loadImage(src);
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, 64, 64);
      const colors = PAL.dominantColors(ctx.getImageData(0, 0, 64, 64).data, 5)
        .filter((col) => C.contrast(col, "#FFFFFF") >= 2); // los muy claros no sirven como color de módulo
      if (paletteFor !== src) return;
      box.innerHTML = "";
      for (const col of colors) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "logo-swatch";
        b.style.background = col;
        b.title = col;
        b.setAttribute("aria-label", tr("Usar {0} en los módulos", col));
        b.addEventListener("click", () => A.commitMany("logo-color", (d) => {
          d.style.fill.mode = "solid";
          d.style.fill.c1 = col;
          d.style.eyes.mode = "same";
          if (d.frame.type !== "none") d.frame.color = col;
        }));
        box.appendChild(b);
      }
      $("#logoPaletteBox").hidden = !colors.length;
    } catch (_) { $("#logoPaletteBox").hidden = true; }
  }

  // =====================================================================
  // ENLACE DEL DISEÑO
  // =====================================================================
  async function copyDesignLink() {
    if (!(await A.requireCode())) return;
    const base = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : PUBLIC_URL;
    const url = base + "#d=" + SC.encodeShare(A.doc);
    const uploaded = A.doc.logo.src && !A.doc.logo.icon;
    try {
      await navigator.clipboard.writeText(url);
      A.toast(uploaded ? "Enlace copiado. El logo subido no viaja en el enlace." : "Enlace copiado. Quien lo abra verá este diseño.");
    } catch (_) {
      window.prompt("Copia este enlace:", url);
    }
  }

  function loadFromHash() {
    const m = /^#d=([A-Za-z0-9_-]+)$/.exec(location.hash);
    if (!m) return;
    history.replaceState(null, "", location.pathname + location.search);
    const d = SC.decodeShare(m[1]);
    if (!d) { A.toast("El enlace del diseño está incompleto.", { error: true }); return; }
    A.replaceDoc(Object.assign(A.clone(A.doc), d, { content: Object.assign(A.clone(A.doc.content), d.content || {}) }), "link");
    A.toast("Diseño abierto desde un enlace. Ctrl+Z para volver a lo anterior.");
  }

  // =====================================================================
  // ENLACES DE ENTRADA: atajos de la app instalada y contenido compartido desde otras apps
  // =====================================================================
  //   ?accion=leer | ?accion=lote   abre esa herramienta
  //   ?tipo=wifi                    empieza con ese tipo de contenido
  //   ?texto=…&enlace=…&titulo=…    lo que otra app compartió con QR Studio (Android)
  function handleLaunchParams() {
    const q = new URLSearchParams(location.search);
    if (![...q.keys()].length) return;
    history.replaceState(null, "", location.pathname + location.hash);

    const shared = (q.get("enlace") || "").trim() || (q.get("texto") || "").trim() || (q.get("titulo") || "").trim();
    if (shared) {
      // Muchas apps meten el enlace dentro del texto («Mira esto https://…»): se usa el enlace si lo hay.
      // Se quita la puntuación que suele quedar pegada al final: «(https://x.com/a).»
      const url = /https?:\/\/\S+/i.exec(shared);
      const link = url ? url[0].replace(/[).,;:!?»"'\]]+$/, "") : "";
      const parsed = P.parseQrText(q.get("enlace") ? shared : link || shared);
      const d = A.clone(A.doc);
      d.type = parsed.type;
      d.content[parsed.type] = Object.assign({}, E.TYPES[parsed.type].defaults || {}, parsed.fields);
      A.replaceDoc(d, "shared");
      A.toast("Creamos el código con lo que compartiste.");
      return;
    }
    const tipo = q.get("tipo");
    if (tipo && E.TYPES[tipo] && tipo !== A.doc.type) {
      const d = A.clone(A.doc);
      d.type = tipo;
      A.replaceDoc(d, "type");
    }
    const accion = q.get("accion");
    if (accion === "leer") $("#readBtn").click();
    else if (accion === "lote") $("#batchBtn").click();
  }

  // Botón «Instalar app» cuando el navegador lo permite (Chrome, Edge, Android).
  function wireInstall() {
    let deferred = null;
    const btn = $("#installBtn");
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferred = e;
      btn.hidden = false;
    });
    btn.addEventListener("click", async () => {
      if (!deferred) return;
      deferred.prompt();
      await deferred.userChoice.catch(() => null);
      deferred = null;
      btn.hidden = true;
    });
    window.addEventListener("appinstalled", () => {
      btn.hidden = true;
      A.toast("QR Studio quedó instalado. Ábrelo desde tu escritorio o pantalla de inicio.");
    });
  }

  // =====================================================================
  function boot() {
    A.hydrateIcons(document);
    wireReader();
    wireSheet();
    $("#saveStyleBtn").addEventListener("click", saveCurrentStyle);
    $("#linkBtn").addEventListener("click", copyDesignLink);
    A.hooks.changed = updateLogoPalette;
    R.ensureFont().then(renderMyStyles);
    updateLogoPalette();
    loadFromHash();
    wireInstall();
    handleLaunchParams();
    window.addEventListener("hashchange", loadFromHash);
  }
  boot();
})();
