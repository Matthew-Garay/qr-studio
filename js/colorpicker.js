// QR Studio — selector de color propio: área de saturación y brillo, barra de tono,
// campos HEX / RGB / HSL, cuentagotas, colores recientes y contraste en vivo.
// Uso: QRS.colorPicker.open(botón, { value, label, onInput(hex), contrastWith() })
window.QRS = window.QRS || {};
window.QRS.colorPicker = (function () {
  "use strict";

  const K = window.QRS.color;
  const RECENT_KEY = "qrstudio.colores.v1";
  const BASICS = ["#000000", "#17212B", "#3A4652", "#7A8590", "#FFFFFF", "#B3124F", "#C0392B", "#D35400",
    "#B7791F", "#1F5135", "#0E6E7A", "#0B2F73", "#2B3BD6", "#4A1D96", "#7A1E3A", "#6B4423"];

  let root, els = {}, opts = null, anchor = null;
  let hsv = { h: 0, s: 0, v: 0 }, hex = "#000000", startHex = "#000000", mode = "hex";

  const getRecent = () => { try { const r = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); return Array.isArray(r) ? r.filter((c) => K.parseColor(c)) : []; } catch (_) { return []; } };
  function pushRecent(c) {
    const list = [c, ...getRecent().filter((x) => x !== c)].slice(0, 12);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch (_) {}
  }

  function build() {
    root = document.createElement("div");
    root.className = "cp";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "false");
    root.hidden = true;
    root.innerHTML =
      '<div class="cp-head"><span class="cp-title"></span><button type="button" class="icon-btn small cp-close" aria-label="Cerrar">' + window.QRS.icons.svg("close") + "</button></div>" +
      '<div class="cp-sv" tabindex="0" role="slider" aria-label="Saturación y brillo. Usa las flechas para ajustar."><span class="cp-sv-thumb"></span></div>' +
      '<div class="cp-row">' +
        '<button type="button" class="icon-btn small cp-drop" aria-label="Cuentagotas: tomar un color de la pantalla" title="Cuentagotas" hidden>' + window.QRS.icons.svg("drop") + "</button>" +
        '<input type="range" class="cp-hue" min="0" max="360" step="1" aria-label="Tono">' +
        '<span class="cp-preview" title="Antes y ahora"><button type="button" class="cp-old" aria-label="Volver al color anterior"></button><span class="cp-new"></span></span>' +
      "</div>" +
      '<div class="seg seg-wide cp-modes" role="group" aria-label="Formato del color">' +
        '<button type="button" data-mode="hex">HEX</button><button type="button" data-mode="rgb">RGB</button><button type="button" data-mode="hsl">HSL</button>' +
      "</div>" +
      '<div class="cp-fields" data-for="hex"><label class="cp-f cp-f-wide"><span>Hexadecimal</span><input type="text" class="cp-hex" spellcheck="false" autocomplete="off" maxlength="40" placeholder="#1E3A8A o rgb(30,58,138)"></label></div>' +
      '<div class="cp-fields" data-for="rgb" hidden>' + ["R", "G", "B"].map((c) => '<label class="cp-f"><span>' + c + '</span><input type="number" min="0" max="255" step="1" inputmode="numeric" data-rgb="' + c.toLowerCase() + '"></label>').join("") + "</div>" +
      '<div class="cp-fields" data-for="hsl" hidden>' +
        '<label class="cp-f"><span>H</span><input type="number" min="0" max="360" step="1" inputmode="numeric" data-hsl="h"></label>' +
        '<label class="cp-f"><span>S %</span><input type="number" min="0" max="100" step="1" inputmode="numeric" data-hsl="s"></label>' +
        '<label class="cp-f"><span>L %</span><input type="number" min="0" max="100" step="1" inputmode="numeric" data-hsl="l"></label>' +
      "</div>" +
      '<p class="cp-contrast" aria-live="polite"></p>' +
      '<p class="cp-sw-title cp-recent-title">Recientes</p><div class="cp-swatches cp-recent"></div>' +
      '<p class="cp-sw-title">Básicos</p><div class="cp-swatches cp-basics"></div>' +
      '<div class="cp-foot"><button type="button" class="btn btn-primary cp-done">Listo</button></div>';
    document.body.appendChild(root);

    els = {
      title: root.querySelector(".cp-title"), sv: root.querySelector(".cp-sv"), thumb: root.querySelector(".cp-sv-thumb"),
      hue: root.querySelector(".cp-hue"), oldSw: root.querySelector(".cp-old"), newSw: root.querySelector(".cp-new"),
      hex: root.querySelector(".cp-hex"), contrast: root.querySelector(".cp-contrast"),
      recent: root.querySelector(".cp-recent"), recentTitle: root.querySelector(".cp-recent-title"), basics: root.querySelector(".cp-basics"),
      drop: root.querySelector(".cp-drop")
    };

    // Área de saturación y brillo
    const fromPointer = (e) => {
      const r = els.sv.getBoundingClientRect();
      hsv.s = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      hsv.v = Math.min(1, Math.max(0, 1 - (e.clientY - r.top) / r.height));
      setFromHsv();
    };
    els.sv.addEventListener("pointerdown", (e) => { els.sv.setPointerCapture(e.pointerId); fromPointer(e); });
    els.sv.addEventListener("pointermove", (e) => { if (els.sv.hasPointerCapture(e.pointerId)) fromPointer(e); });
    els.sv.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 0.1 : 0.01;
      const d = { ArrowLeft: ["s", -step], ArrowRight: ["s", step], ArrowUp: ["v", step], ArrowDown: ["v", -step] }[e.key];
      if (!d) return;
      e.preventDefault();
      hsv[d[0]] = Math.min(1, Math.max(0, hsv[d[0]] + d[1]));
      setFromHsv();
    });
    els.hue.addEventListener("input", () => { hsv.h = Number(els.hue.value); setFromHsv(); });

    // Campos
    // En vivo solo colores completos; las formas cortas (#RGB, «r g b») al pulsar Enter o salir.
    const applyHex = () => { const c = K.parseColor(els.hex.value); if (c && c !== hex) setFromHex(c, "hex"); els.hex.value = hex; };
    els.hex.addEventListener("input", () => { if (K.isComplete(els.hex.value)) setFromHex(K.parseColor(els.hex.value), "hex"); });
    els.hex.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); applyHex(); } });
    els.hex.addEventListener("blur", applyHex);
    root.querySelectorAll("[data-rgb]").forEach((inp) => inp.addEventListener("input", () => {
      const v = {};
      root.querySelectorAll("[data-rgb]").forEach((i) => { v[i.dataset.rgb] = Math.min(255, Math.max(0, Number(i.value) || 0)); });
      setFromHex(K.rgbToHex(v), "rgb");
    }));
    root.querySelectorAll("[data-hsl]").forEach((inp) => inp.addEventListener("input", () => {
      const v = {};
      root.querySelectorAll("[data-hsl]").forEach((i) => { v[i.dataset.hsl] = Math.max(0, Number(i.value) || 0); });
      v.h = Math.min(360, v.h) % 360; v.s = Math.min(100, v.s); v.l = Math.min(100, v.l);
      setFromHex(K.rgbToHex(K.hslToRgb(v)), "hsl");
    }));
    root.querySelector(".cp-modes").addEventListener("click", (e) => {
      const b = e.target.closest("[data-mode]");
      if (!b) return;
      mode = b.dataset.mode;
      try { localStorage.setItem("qrstudio.formatoColor", mode); } catch (_) {}
      syncMode();
    });

    // Muestras
    for (const c of BASICS) els.basics.appendChild(swatch(c));
    els.oldSw.addEventListener("click", () => setFromHex(startHex));

    // Cuentagotas (Chrome y Edge de escritorio)
    if ("EyeDropper" in window) {
      els.drop.hidden = false;
      els.drop.addEventListener("click", async () => {
        try { const r = await new window.EyeDropper().open(); setFromHex(K.parseColor(r.sRGBHex) || hex); } catch (_) {}
      });
    }

    root.querySelector(".cp-close").addEventListener("click", () => close(true));
    root.querySelector(".cp-done").addEventListener("click", () => close(true));
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.stopPropagation(); close(true); }
      if (e.key === "Tab") trapFocus(e);
    });
    document.addEventListener("pointerdown", (e) => {
      if (!root.hidden && !root.contains(e.target) && e.target !== anchor && !anchor.contains(e.target)) close(false);
    }, true);
    window.addEventListener("resize", () => { if (!root.hidden) position(); });

    try { mode = localStorage.getItem("qrstudio.formatoColor") || "hex"; } catch (_) {}
  }

  function swatch(c) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "cp-swatch";
    b.style.background = c;
    b.title = c;
    b.setAttribute("aria-label", window.QRS.i18n.t("Usar {0}", c));
    b.addEventListener("click", () => setFromHex(c));
    return b;
  }

  function trapFocus(e) {
    const f = Array.from(root.querySelectorAll("button, input, [tabindex='0']")).filter((x) => !x.hidden && x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function syncMode() {
    root.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === mode));
    root.querySelectorAll(".cp-fields").forEach((f) => { f.hidden = f.dataset.for !== mode; });
  }

  function setFromHsv() {
    hex = K.rgbToHex(K.hsvToRgb(hsv));
    render(null);
    emit();
  }
  function setFromHex(c, source) {
    hex = c;
    const next = K.rgbToHsv(K.hexToRgb(c));
    // Con grises la saturación es 0 y el tono no cuenta: se conserva el anterior.
    if (next.s === 0) next.h = hsv.h;
    hsv = next;
    render(source);
    emit();
  }
  function emit() { if (opts && opts.onInput) opts.onInput(hex); }

  function render(source) {
    els.sv.style.setProperty("--hue", hsv.h);
    els.thumb.style.left = hsv.s * 100 + "%";
    els.thumb.style.top = (1 - hsv.v) * 100 + "%";
    els.thumb.style.background = hex;
    els.sv.setAttribute("aria-valuetext", window.QRS.i18n.t("Saturación {0} %, brillo {1} %", Math.round(hsv.s * 100), Math.round(hsv.v * 100)));
    els.hue.value = Math.round(hsv.h);
    els.newSw.style.background = hex;
    if (source !== "hex" && document.activeElement !== els.hex) els.hex.value = hex;
    if (source !== "rgb") { const c = K.hexToRgb(hex); root.querySelectorAll("[data-rgb]").forEach((i) => { i.value = c[i.dataset.rgb]; }); }
    if (source !== "hsl") { const c = K.rgbToHsl(K.hexToRgb(hex)); root.querySelectorAll("[data-hsl]").forEach((i) => { i.value = Math.round(c[i.dataset.hsl]); }); }
    // contrastWith() puede devolver varios colores (un degradado): cuenta el peor caso.
    const raw = opts && opts.contrastWith ? opts.contrastWith() : null;
    const others = (Array.isArray(raw) ? raw : raw ? [raw] : []).filter(Boolean);
    if (others.length) {
      const r = Math.min(...others.map((o) => window.QRS.checks.contrast(hex, o)));
      const level = r >= 4.5 ? "bueno" : r >= 3 ? "justo" : "bajo";
      els.contrast.textContent = window.QRS.i18n.t("Contraste {0} ({1}:1) con {2}", window.QRS.i18n.t(level), r.toFixed(1), window.QRS.i18n.t(opts.contrastLabel || "el fondo"));
      els.contrast.dataset.level = level;
      els.contrast.hidden = false;
    } else els.contrast.hidden = true;
  }

  function position() {
    if (window.matchMedia("(max-width: 600px)").matches) { root.classList.add("sheet"); root.style.left = root.style.top = ""; return; }
    root.classList.remove("sheet");
    const a = anchor.getBoundingClientRect();
    const w = root.offsetWidth, h = root.offsetHeight, m = 8, vw = window.innerWidth, vh = window.innerHeight;
    const clampTop = (t) => Math.min(vh - h - m, Math.max(m, t));
    let left, top;
    if (a.bottom + 6 + h <= vh - m) { left = a.left; top = a.bottom + 6; }          // debajo
    else if (a.left - w - 12 >= m) { left = a.left - w - 12; top = clampTop(a.top + a.height / 2 - h / 2); } // a la izquierda, sin tapar el botón
    else if (a.top - h - 6 >= m) { left = a.left; top = a.top - h - 6; }            // encima
    else { left = a.right + 12; top = clampTop(a.top - h / 2); }                     // a la derecha
    root.style.left = Math.min(vw - w - m, Math.max(m, left)) + "px";
    root.style.top = top + "px";
  }

  function open(anchorEl, options) {
    if (!root) build();
    if (!root.hidden) close(false);
    anchor = anchorEl;
    opts = options;
    startHex = K.parseColor(options.value) || "#000000";
    els.title.textContent = options.label || "Color";
    root.setAttribute("aria-label", options.label || "Color");
    els.oldSw.style.background = startHex;
    const recent = getRecent();
    els.recent.replaceChildren(...recent.map(swatch));
    els.recent.hidden = els.recentTitle.hidden = !recent.length;
    hex = startHex;
    hsv = K.rgbToHsv(K.hexToRgb(hex));
    syncMode();
    render(null);
    root.hidden = false;
    anchor.setAttribute("aria-expanded", "true");
    position();
    els.sv.focus({ preventScroll: true });
  }

  function close(returnFocus) {
    if (!root || root.hidden) return;
    root.hidden = true;
    if (hex !== startHex) pushRecent(hex);
    if (anchor) {
      anchor.setAttribute("aria-expanded", "false");
      if (returnFocus) anchor.focus();
    }
    opts = null;
  }

  const isOpen = () => !!root && !root.hidden;
  return {
    open, close, isOpen,
    isOpenFor: (el) => isOpen() && anchor === el,
    // Si el botón que abrió la paleta deja de verse (deshacer, cambiar a color liso…), se cierra.
    closeIfDetached: () => { if (isOpen() && (!anchor || !anchor.isConnected || anchor.offsetParent === null)) close(false); }
  };
})();
