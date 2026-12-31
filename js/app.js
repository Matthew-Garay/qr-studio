// QR Studio — interfaz.
// Un único documento (`doc`) describe el código: contenido + diseño. Todo cambio pasa por commit(),
// que guarda el paso para deshacer, actualiza la interfaz y vuelve a dibujar.
(function () {
  "use strict";

  const { encode: E, checks: C, render: R, zip: Z, batch: B, icons: I, sanitize: S } = window.QRS;
  const tr = (...args) => window.QRS.i18n.t(...args);
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  // ---------- valores iniciales ----------
  const { DEFAULT_DOC, DEFAULT_PREFS, PRESETS } = window.QRS.defaults;

  const DOT_TYPES = [["square", "Cuadrados"], ["rounded", "Redondeados"], ["extra-rounded", "Muy redondeados"], ["dots", "Puntos"], ["classy", "Elegantes"], ["classy-rounded", "Elegantes suaves"]];
  const EYE_FRAME_TYPES = [["square", "Cuadrado"], ["extra-rounded", "Redondeado"], ["dot", "Círculo"], ["dots", "Puntos"], ["classy", "Hoja"], ["rounded", "Suave"]];
  const EYE_DOT_TYPES = [["square", "Cuadrado"], ["extra-rounded", "Redondeado"], ["dot", "Círculo"], ["dots", "Puntos"], ["classy", "Hoja"], ["rounded", "Suave"]];
  const ECC_NOTES = {
    L: "Recupera hasta un 7 % de daño. Código más simple, bueno para pantallas.",
    M: "Recupera hasta un 15 % de daño. Equilibrado para casi todo.",
    Q: "Recupera hasta un 25 % de daño. Para exteriores o superficies que se ensucian.",
    H: "Recupera hasta un 30 % de daño. La mejor opción si lleva logo."
  };
  const PALETTES = [
    ["#17212B", "#FFFFFF"], ["#000000", "#FFFFFF"], ["#2B3BD6", "#EEF0FF"], ["#1F5135", "#EEF6EF"],
    ["#7A1E3A", "#FBEFF2"], ["#7A4206", "#FFF4E0"], ["#0E5A6B", "#E8F5F7"], ["#3A2A6B", "#F2EFFA"]
  ];
  const FRAME_CHIPS = ["Escanéame", "Ver menú", "Wi-Fi gratis", "Sígueme", "Paga aquí", "Guárdame"];
  const SAMPLE = "https://qr.studio/muestra";

  // ---------- almacenamiento seguro ----------
  const store = {
    get(k, fallback) { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch (_) { return fallback; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } }
  };
  const K = { doc: "qrstudio.trabajo.v2", prefs: "qrstudio.preferencias.v2", lib: "qrstudio.biblioteca.v2", theme: "qrstudio.tema" };

  function mergeDeep(base, extra) {
    if (!extra || typeof extra !== "object") return base;
    for (const k of Object.keys(extra)) {
      const v = extra[k];
      if (v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object") mergeDeep(base[k], v);
      else if (v !== undefined) base[k] = v;
    }
    return base;
  }

  // Todo diseño que llega de fuera (almacenamiento o archivo importado) pasa por aquí.
  const cleanDoc = (d) => S.sanitizeDoc(d, DEFAULT_DOC, Object.keys(E.TYPES));
  let doc = cleanDoc(store.get(K.doc, null) || DEFAULT_DOC);
  const prefs = (() => {
    const saved = store.get(K.prefs, {}) || {};
    const p = Object.assign({}, DEFAULT_PREFS, saved);
    // Preferencias 2.0: el ancho del PDF estaba en «cm».
    if (saved.physical == null && saved.cm) { p.physical = Number(saved.cm) || 5; p.unit = "cm"; }
    if (![72, 300, 600].includes(Number(p.dpi))) p.dpi = 72;
    if (!["cm", "mm", "in"].includes(p.unit)) p.unit = "cm";
    if (p.format === "webp" && p.dpi > 72) p.dpi = 72;
    return p;
  })();
  const Un = window.QRS.units;
  const MAX_PX = 6000;
  const TOO_BIG = "Demasiado grande: baja el tamaño o los ppp.";
  let currentLibId = null;

  // ---------- utilidades de rutas ----------
  const getPath = (obj, path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
  function setPath(obj, path, value) {
    const keys = path.split(".");
    let o = obj;
    for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]] = o[keys[i]] || {};
    o[keys[keys.length - 1]] = value;
  }
  function contentOf(type) {
    if (!doc.content[type]) doc.content[type] = Object.assign({}, E.TYPES[type].defaults || {});
    return doc.content[type];
  }

  // ---------- historial ----------
  // Cada paso guarda el diseño y a qué elemento de la biblioteca corresponde,
  // para que «Guardar cambios» nunca sobrescriba otro código tras deshacer.
  const hist = { past: [], future: [], key: "", time: 0 };
  const snapshot = () => JSON.stringify({ doc, libId: currentLibId });
  function restore(s) {
    const o = JSON.parse(s);
    doc = o.doc;
    currentLibId = o.libId;
  }
  function checkpoint(key) {
    const now = Date.now();
    if (key && key === hist.key && now - hist.time < 800) { hist.time = now; return; }
    hist.past.push(snapshot());
    if (hist.past.length > 80) hist.past.shift();
    hist.future = [];
    hist.key = key || "";
    hist.time = now;
    syncHistoryButtons();
  }
  function undo() {
    if (!hist.past.length) return;
    hist.future.push(snapshot());
    restore(hist.past.pop());
    hist.key = "";
    docReplaced();
  }
  function redo() {
    if (!hist.future.length) return;
    hist.past.push(snapshot());
    restore(hist.future.pop());
    hist.key = "";
    docReplaced();
  }
  function syncHistoryButtons() {
    $("#undoBtn").disabled = !hist.past.length;
    $("#redoBtn").disabled = !hist.future.length;
  }

  function commit(path, value) {
    checkpoint(path);
    setPath(doc, path, value);
    changed();
  }
  function commitMany(key, fn) {
    checkpoint(key);
    fn(doc);
    changed();
  }
  const saveDoc = debounce(() => store.set(K.doc, doc), 400);
  function changed() {
    syncUI();
    scheduleRender();
    saveDoc();
    if (hooks.changed) hooks.changed();
  }
  const hooks = {}; // los módulos extra (js/extras.js) se enganchan aquí
  function docReplaced() {
    if (window.QRS.colorPicker) window.QRS.colorPicker.close(false);
    touched.clear();
    renderTypeGrid();
    renderForm();
    changed();
    syncHistoryButtons();
  }

  // ---------- iconos en botones ----------
  function hydrateIcons(root) {
    $$("[data-icon]", root).forEach((el) => {
      if (el.dataset.iconDone) return;
      el.insertAdjacentHTML("afterbegin", I.svg(el.dataset.icon));
      el.dataset.iconDone = "1";
    });
  }

  // ---------- avisos ----------
  function toast(msg, opts) {
    opts = opts || {};
    const t = document.createElement("div");
    t.className = "toast" + (opts.error ? " error" : "");
    const span = document.createElement("span");
    span.textContent = msg;
    t.appendChild(span);
    if (opts.action) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = opts.action.label;
      b.addEventListener("click", () => { opts.action.run(); t.remove(); });
      t.appendChild(b);
    }
    $("#toasts").appendChild(t);
    setTimeout(() => t.remove(), opts.action ? 6000 : 3200);
  }

  // =====================================================================
  // CONTENIDO
  // =====================================================================
  const touched = new Set();
  let showAllErrors = false;

  function renderTypeGrid() {
    const grid = $("#typeGrid");
    if (!grid.children.length) {
      for (const [id, t] of Object.entries(E.TYPES)) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "type-btn";
        b.setAttribute("role", "radio");
        b.dataset.type = id;
        b.innerHTML = I.svg(t.icon) + "<span>" + t.label + "</span>";
        b.addEventListener("click", () => selectType(id));
        grid.appendChild(b);
      }
      grid.addEventListener("keydown", (e) => {
        const keys = { ArrowRight: 1, ArrowDown: 4, ArrowLeft: -1, ArrowUp: -4 };
        if (!(e.key in keys)) return;
        e.preventDefault();
        const ids = Object.keys(E.TYPES);
        const cols = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
        const step = Math.abs(keys[e.key]) === 4 ? Math.sign(keys[e.key]) * cols : keys[e.key];
        const next = ids[(ids.indexOf(doc.type) + step + ids.length) % ids.length];
        selectType(next);
        $('[data-type="' + next + '"]', grid).focus();
      });
    }
    $$(".type-btn", grid).forEach((b) => {
      const on = b.dataset.type === doc.type;
      b.setAttribute("aria-checked", on);
      b.tabIndex = on ? 0 : -1;
    });
    $("#typeHint").textContent = E.TYPES[doc.type].hint;
  }

  function selectType(id) {
    if (id === doc.type) return;
    checkpoint("type");
    doc.type = id;
    touched.clear();
    showAllErrors = false;
    renderTypeGrid();
    renderForm();
    changed();
  }

  function renderForm() {
    const form = $("#contentForm");
    const type = doc.type;
    const t = E.TYPES[type];
    const vals = contentOf(type);
    form.innerHTML = "";
    for (const f of t.fields) {
      const id = "f-" + type + "-" + f.key;
      let wrap;
      if (f.type === "checkbox") {
        wrap = document.createElement("label");
        wrap.className = "check";
        wrap.innerHTML = '<input type="checkbox" id="' + id + '"><span></span>';
        $("span", wrap).textContent = f.label;
        $("input", wrap).checked = !!vals[f.key];
      } else {
        wrap = document.createElement("div");
        wrap.className = "field" + (f.half ? " half" : "");
        const label = document.createElement("label");
        label.htmlFor = id;
        label.innerHTML = "<span></span>";
        label.firstChild.textContent = f.label;
        if (f.required) label.insertAdjacentHTML("beforeend", '<span class="req" aria-hidden="true">*</span>');
        wrap.appendChild(label);

        let ctrl;
        if (f.type === "textarea") ctrl = document.createElement("textarea");
        else if (f.type === "select") {
          ctrl = document.createElement("select");
          for (const [v, l] of f.options) ctrl.add(new Option(l, v));
        } else {
          ctrl = document.createElement("input");
          ctrl.type = f.type === "password" ? "password" : f.type;
          if (f.step) ctrl.step = f.step;
          if (f.type === "number") ctrl.inputMode = "decimal";
        }
        ctrl.id = id;
        if (f.placeholder) ctrl.placeholder = f.placeholder;
        ctrl.autocomplete = f.autocomplete || "off";
        if (f.required) ctrl.setAttribute("aria-required", "true");
        ctrl.setAttribute("aria-describedby", id + "-msg");
        const v = vals[f.key] != null ? vals[f.key] : (t.defaults && t.defaults[f.key]) || "";
        ctrl.value = v;
        if (f.type === "password") {
          const pw = document.createElement("div");
          pw.className = "pass-wrap";
          pw.appendChild(ctrl);
          const tog = document.createElement("button");
          tog.type = "button";
          tog.className = "pass-toggle";
          tog.textContent = "Mostrar";
          tog.setAttribute("aria-controls", id);
          tog.addEventListener("click", () => {
            const show = ctrl.type === "password";
            ctrl.type = show ? "text" : "password";
            tog.textContent = show ? "Ocultar" : "Mostrar";
          });
          pw.appendChild(tog);
          wrap.appendChild(pw);
        } else wrap.appendChild(ctrl);
        const msg = document.createElement("p");
        msg.id = id + "-msg";
        msg.className = f.help ? "field-help" : "field-error";
        msg.textContent = f.help || "";
        msg.dataset.help = f.help || "";
        wrap.appendChild(msg);
      }
      wrap.dataset.key = f.key;
      const input = $("#" + id, wrap) || $("input", wrap);
      input.dataset.key = f.key;
      form.appendChild(wrap);
    }
    updateShowIf();
  }

  function updateShowIf() {
    const t = E.TYPES[doc.type];
    const vals = Object.assign({}, t.defaults || {}, contentOf(doc.type));
    for (const f of t.fields) {
      if (!f.showIf) continue;
      const w = $('#contentForm [data-key="' + f.key + '"]');
      if (w) w.hidden = !f.showIf(vals);
    }
  }

  function showFieldErrors(errors) {
    for (const wrap of $$("#contentForm .field")) {
      const key = wrap.dataset.key;
      const msg = $("p", wrap);
      const err = errors[key] && (showAllErrors || touched.has(key)) ? errors[key] : "";
      wrap.classList.toggle("invalid", !!err);
      const ctrl = $("[data-key]", wrap);
      if (ctrl) ctrl.setAttribute("aria-invalid", err ? "true" : "false");
      msg.className = err ? "field-error" : "field-help";
      msg.textContent = err || msg.dataset.help;
    }
  }

  function onFieldInput(e) {
    const key = e.target.dataset.key;
    if (!key) return;
    checkpoint("content." + doc.type + "." + key);
    const vals = contentOf(doc.type);
    vals[key] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (doc.type === "location" && key === "paste") {
      const ll = E.parseMapsLink(vals.paste);
      if (ll) {
        vals.lat = ll.lat; vals.lng = ll.lng;
        $("#f-location-lat").value = ll.lat;
        $("#f-location-lng").value = ll.lng;
        touched.add("lat"); touched.add("lng");
      }
    }
    if (e.target.type === "checkbox" || e.target.tagName === "SELECT") touched.add(key);
    updateShowIf();
    scheduleRender();
    saveDoc();
  }

  // =====================================================================
  // INSPECTOR
  // =====================================================================
  function evalShow(expr) {
    const m = /^([\w.]+)(!=|=)?(.*)$/.exec(expr);
    if (!m) return true;
    const v = getPath(doc, m[1]);
    if (!m[2]) return !!v;
    const eq = m[3].split(",").includes(String(v)); // «=linear,radial» admite varios valores
    return m[2] === "=" ? eq : !eq;
  }

  // Con qué color se compara cada uno al mostrar el contraste en el selector.
  // Devuelve todos los colores con los que compite (en un degradado, ambos extremos):
  // el selector muestra el peor contraste, igual que las comprobaciones de legibilidad.
  function contrastPartner(path) {
    const paint = (f) => (f.mode === "transparent" ? ["#FFFFFF"] : f.mode === "solid" ? [f.c1] : f.stops.map((x) => x.color));
    if (path.startsWith("style.fill") || path.startsWith("style.eyes")) return { get: () => paint(doc.style.bg), label: "el fondo" };
    if (path.startsWith("style.bg")) return { get: () => paint(doc.style.fill), label: "los módulos" };
    if (path === "frame.textColor") return { get: () => [doc.frame.color], label: "el marco" };
    if (path === "frame.color" && doc.frame.type !== "viewfinder") return { get: () => [doc.frame.textColor], label: "el texto" };
    return null;
  }

  function buildColorInputs() {
    $$(".color[data-color]").forEach((box) => {
      const path = box.dataset.color;
      box.innerHTML = '<button type="button" class="swatch-btn" aria-haspopup="dialog" aria-expanded="false"></button><input type="text" maxlength="40" spellcheck="false" autocomplete="off">';
      const btn = box.querySelector("button");
      const hex = box.querySelector("input");
      btn.title = "Abrir la paleta";
      hex.placeholder = "#000000";
      btn.addEventListener("click", () => {
        // Un segundo clic en la misma muestra cierra la paleta.
        if (window.QRS.colorPicker.isOpenFor(btn)) { window.QRS.colorPicker.close(true); return; }
        const partner = contrastPartner(path);
        window.QRS.colorPicker.open(btn, {
          value: getPath(doc, path),
          label: box.dataset.label,
          onInput: (v) => commit(path, v),
          contrastWith: partner ? partner.get : null,
          contrastLabel: partner ? partner.label : ""
        });
      });
      // El campo acepta #RRGGBB, rgb(…) y hsl(…) en vivo; #RGB y «30 58 138» al pulsar Enter o salir,
      // para no aplicar colores a medio escribir (#1E3 de camino a #1E3A8A).
      const K = window.QRS.color;
      const apply = () => { const v = K.parseColor(hex.value); if (v && v !== getPath(doc, path)) commit(path, v); hex.value = getPath(doc, path); };
      hex.addEventListener("input", () => { if (K.isComplete(hex.value)) commit(path, K.parseColor(hex.value)); });
      hex.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); apply(); } });
      hex.addEventListener("blur", apply);
    });
  }

  // Editores de degradado (módulos y fondo). Cada gesto de arrastre es un solo paso de deshacer.
  const gradEditors = [];
  function buildGradientEditors() {
    $$(".grad[data-grad]").forEach((el) => {
      const path = el.dataset.grad;
      const partner = contrastPartner(path);
      gradEditors.push(window.QRS.gradientEditor.mount(el, {
        label: el.dataset.label,
        get: () => getPath(doc, path + ".stops"),
        set: (stops, key) => commitMany(key, (d) => { setPath(d, path + ".stops", stops); }),
        contrastWith: partner ? partner.get : null,
        contrastLabel: partner ? partner.label : ""
      }));
    });
  }

  function wireBindings() {
    document.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-bind]");
      if (!b) return;
      let v = b.dataset.value;
      commit(b.dataset.bind, v);
    });
    $$("input[data-bind]").forEach((inp) => {
      const path = inp.dataset.bind;
      inp.addEventListener("input", () => {
        let v;
        if (inp.type === "checkbox") v = inp.checked;
        else if ("num" in inp.dataset) v = Number(inp.value) / (Number(inp.dataset.scale) || 1);
        else v = inp.value;
        commit(path, v);
      });
    });
  }

  function syncUI() {
    $$("button[data-bind]").forEach((b) => b.setAttribute("aria-pressed", String(getPath(doc, b.dataset.bind)) === b.dataset.value));
    $$("input[data-bind]").forEach((inp) => {
      if (document.activeElement === inp && inp.type !== "range") return;
      const v = getPath(doc, inp.dataset.bind);
      if (inp.type === "checkbox") inp.checked = !!v;
      else if ("num" in inp.dataset) inp.value = Math.round(v * (Number(inp.dataset.scale) || 1));
      else inp.value = v == null ? "" : v;
    });
    $$("output[data-out]").forEach((o) => {
      const v = getPath(doc, o.dataset.out) * (Number(o.dataset.scale) || 1);
      o.textContent = Math.round(v) + tr(o.dataset.unit || "");
    });
    $$(".color[data-color]").forEach((box) => {
      const name = tr(box.dataset.label);
      box.querySelector(".swatch-btn").setAttribute("aria-label", tr("Elegir: {0}", name));
      box.querySelector("input").setAttribute("aria-label", tr("{0}: escribe HEX, RGB o HSL", name));
      const v = getPath(doc, box.dataset.color) || "#000000";
      box.querySelector(".swatch-btn").style.background = v;
      const hex = box.querySelector("input");
      if (document.activeElement !== hex) hex.value = v.toUpperCase();
    });
    $$("[data-show]").forEach((el) => { el.hidden = !evalShow(el.dataset.show); });
    gradEditors.forEach((g) => g.sync());
    const fr = R.FRAMES[doc.frame.type] || {};
    $$("[data-show-text]").forEach((el) => { el.hidden = !fr.text; });
    $$("[data-show-text2]").forEach((el) => { el.hidden = !fr.text2; });
    $$("[data-show-icon]").forEach((el) => { el.hidden = !fr.icon; });
    $("#showPasswordRow").hidden = !(doc.frame.type === "wifi-card" && doc.type === "wifi");

    for (const [id, path] of [["#dotTiles", "style.dots"], ["#eyeFrameTiles", "style.eyeFrame"], ["#eyeDotTiles", "style.eyeDot"], ["#frameTiles", "frame.type"]]) {
      $$(".tile", $(id)).forEach((t) => t.setAttribute("aria-pressed", getPath(doc, path) === t.dataset.value));
    }
    $$(".icon-pick").forEach((b) => b.setAttribute("aria-pressed", doc.logo.icon === b.dataset.iconName && !!doc.logo.src));

    const scalable = R.canScale(doc.style);
    $("#dotScale").disabled = !scalable;
    $("#dotScaleNote").hidden = scalable;
    $("#dotScaleNote").textContent = doc.style.shape === "circle" ? "No disponible con la silueta circular." : "Disponible con Cuadrados y Puntos.";
    $("#eccNote").textContent = ECC_NOTES[doc.style.ecc];
    $("#logoCurrent").hidden = !doc.logo.src;
    $("#bgImageCurrent").hidden = !doc.style.bg.image.src;
    $("#bgImageDrop").hidden = !!doc.style.bg.image.src;
    if (doc.style.bg.image.src && $("#bgImageThumb").src !== doc.style.bg.image.src) $("#bgImageThumb").src = doc.style.bg.image.src;
    if (doc.logo.original) $("#logoThumb").src = doc.logo.original;
    $("#logoBorderColor").hidden = !(doc.logo.border.width > 0);

    // resúmenes de cada sección
    const dl = DOT_TYPES.find((d) => d[0] === doc.style.dots);
    $("#sumShape").textContent = (dl ? dl[1] : "") + (doc.style.shape === "circle" ? ", circular" : "");
    const paintCss = (f) => (f.mode === "transparent" ? "repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/8px 8px" : f.mode === "solid" ? f.c1 : "linear-gradient(135deg," + f.stops.map((x) => x.color + " " + Math.round(x.offset * 100) + "%").join(",") + ")");
    const swatches = [doc.style.fill, doc.style.bg].map((f) => {
      const s = document.createElement("span");
      s.className = "sum-swatch";
      s.style.background = paintCss(f);
      return s;
    });
    $("#sumColor").replaceChildren(...swatches);
    $("#sumLogo").textContent = doc.logo.src ? (doc.logo.icon ? "Icono" : "Imagen") : "Ninguno";
    $("#sumFrame").textContent = (R.FRAMES[doc.frame.type] || R.FRAMES.none).label;
    $("#sumTech").textContent = tr("Corrección {0}, margen {1}", doc.style.ecc, doc.style.quiet);

    syncHistoryButtons();
    syncExportUI();
    if (window.QRS.colorPicker) window.QRS.colorPicker.closeIfDetached();
  }

  // Muestras de forma (dibujadas con el mismo motor)
  async function buildShapeTiles() {
    const groups = [
      ["#dotTiles", "style.dots", DOT_TYPES, (d, v) => { d.style.dots = v; d.style.eyeFrame = "square"; d.style.eyeDot = "square"; }],
      ["#eyeFrameTiles", "style.eyeFrame", EYE_FRAME_TYPES, (d, v) => { d.style.dots = "square"; d.style.eyeFrame = v; d.style.eyeDot = "square"; }],
      ["#eyeDotTiles", "style.eyeDot", EYE_DOT_TYPES, (d, v) => { d.style.dots = "square"; d.style.eyeFrame = "square"; d.style.eyeDot = v; }]
    ];
    for (const [sel, path, list, apply] of groups) {
      const box = $(sel);
      for (const [value, label] of list) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "tile";
        b.dataset.value = value;
        b.innerHTML = '<img alt=""><span></span>';
        $("span", b).textContent = label;
        b.addEventListener("click", () => commit(path, value));
        box.appendChild(b);
        const d = clone(DEFAULT_DOC);
        d.style.fill = Object.assign(d.style.fill, { mode: "solid", c1: "#17212B" });
        d.style.eyes.mode = "same";
        apply(d, value);
        R.tile(d, SAMPLE).then((src) => { $("img", b).src = src; }).catch(() => {});
      }
    }
  }

  // Botones de fuente: cada nombre se ve en su fuente en cuanto se carga (al abrir «Marco y texto»).
  function buildFontGrid() {
    const box = $("#fontGrid");
    for (const f of window.QRS.fonts.LIST) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "font-pick";
      b.dataset.bind = "frame.font";
      b.dataset.value = f.id;
      b.textContent = f.label;
      box.appendChild(b);
    }
    const sect = $('[data-sect="frame"]');
    const preview = () => {
      for (const f of window.QRS.fonts.LIST) {
        window.QRS.fonts.load(f.id).then(() => {
          const b = $('.font-pick[data-value="' + f.id + '"]', box);
          b.style.fontFamily = "'" + f.family + "', sans-serif";
          b.style.fontWeight = f.weight;
          if (f.uiSize) b.style.fontSize = f.uiSize + "px";
        }).catch(() => {});
      }
    };
    if (sect.open) preview();
    else sect.addEventListener("toggle", () => { if (sect.open) preview(); }, { once: true });
  }

  // Miniaturas de marco dibujadas con el mismo motor, sobre un código de muestra.
  // ¿El texto del marco es una de las frases propuestas (en cualquier idioma)? Si key, ¿es esa?
  function isChipText(text, key) {
    const I18 = window.QRS.i18n;
    const k = I18.KEYS.has(text) ? text : I18.REV[text];
    return key ? k === key : FRAME_CHIPS.includes(k);
  }
  // Al cambiar de idioma, una frase propuesta del marco («Escanéame», «Ver menú»…) se cambia también.
  // Solo si está en el idioma de antes (al arrancar, el español, como se guarda por defecto): así un
  // texto escrito por el usuario que coincide con la frase en otro idioma no se toca. No es un paso de deshacer.
  let frameLang = "es";
  function localizeFrameText() {
    const I18 = window.QRS.i18n;
    const inLang = (k) => (frameLang === "es" ? k : (I18.DICT[frameLang] || {})[k]);
    const key = FRAME_CHIPS.find((k) => inLang(k) === doc.frame.text);
    frameLang = I18.getLang();
    if (key) doc.frame.text = tr(key);
  }

  function buildFrameTiles() {
    const box = $("#frameTiles");
    for (const [value, f] of Object.entries(R.FRAMES)) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tile";
      b.dataset.value = value;
      b.innerHTML = '<img alt=""><span></span>';
      $("span", b).textContent = f.label;
      b.addEventListener("click", () => commitMany("frame-type", (d) => {
        d.frame.type = value;
        // La tarjeta Wi-Fi propone su título e icono si el texto sigue siendo el predeterminado.
        if (value === "wifi-card") {
          if (!d.frame.text || isChipText(d.frame.text, "Escanéame")) d.frame.text = tr("Wi-Fi gratis");
          if (!d.frame.icon) d.frame.icon = "wifi";
        }
      }));
      box.appendChild(b);
      const d = clone(DEFAULT_DOC);
      d.style.quiet = 2;
      Object.assign(d.frame, { type: value, text: tr(value === "wifi-card" ? "Wi-Fi" : value === "table-tent" ? "Menú" : "Escanéame"), text2: "" });
      R.compose(d, SAMPLE).then((out) => { $("img", b).src = R.svgDataUrl(out.svg); }).catch(() => {});
    }
    const icons = $("#frameIcons");
    for (const name of ["", ...I.LOGO_SET]) {
      const c = document.createElement("button");
      c.type = "button";
      c.className = "icon-pick";
      c.dataset.bind = "frame.icon";
      c.dataset.value = name;
      c.setAttribute("aria-label", name ? tr("Icono {0}", name) : tr("Sin icono"));
      c.innerHTML = name ? I.svg(name) : '<span class="no-icon">—</span>';
      icons.appendChild(c);
    }
    const chips = $("#frameChips");
    for (const text of FRAME_CHIPS) {
      const c = document.createElement("button");
      c.type = "button";
      c.className = "chip";
      c.textContent = text;
      c.addEventListener("click", () => commit("frame.text", tr(text)));
      chips.appendChild(c);
    }
  }

  function applyPreset(p) {
    commitMany("preset", (d) => {
      const keep = { ecc: d.style.ecc, quiet: d.style.quiet };
      mergeDeep(d.style, clone(p.style));
      Object.assign(d.style, keep);
      const text = d.frame.text;
      mergeDeep(d.frame, clone(p.frame));
      d.frame.text = text || tr("Escanéame");
    });
    toast(tr("Estilo «{0}» aplicado", p.name));
  }

  function buildPresets() {
    const box = $("#presetGrid");
    for (const p of PRESETS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "preset";
      b.innerHTML = '<img alt=""><span></span>';
      $("span", b).textContent = p.name;
      b.addEventListener("click", () => applyPreset(p));
      box.appendChild(b);
      const d = clone(DEFAULT_DOC);
      mergeDeep(d.style, clone(p.style));
      mergeDeep(d.frame, clone(p.frame));
      d.style.quiet = 2;
      R.compose(d, SAMPLE).then((out) => { $("img", b).src = R.svgDataUrl(out.svg); }).catch(() => {});
    }
  }

  function buildPalettes() {
    const box = $("#palettes");
    for (const [fg, bg] of PALETTES) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "palette";
      b.title = tr("{0} sobre {1}", fg, bg);
      b.setAttribute("aria-label", tr("Módulos {0} sobre fondo {1}", fg, bg));
      b.innerHTML = '<span style="background:' + bg + '"></span><span style="background:' + fg + '"></span>';
      b.addEventListener("click", () => commitMany("palette", (d) => {
        d.style.fill.mode = "solid"; d.style.fill.c1 = fg;
        d.style.eyes.mode = "same";
        if (d.style.bg.mode !== "transparent") { d.style.bg.mode = "solid"; d.style.bg.c1 = bg; }
        if (d.frame.type !== "none") d.frame.color = fg;
      }));
      box.appendChild(b);
    }
  }

  // =====================================================================
  // LOGO
  // =====================================================================
  function buildIconGrid() {
    const box = $("#iconGrid");
    for (const name of I.LOGO_SET) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "icon-pick";
      b.dataset.iconName = name;
      b.setAttribute("aria-label", tr("Usar icono {0}", name));
      b.innerHTML = I.svg(name);
      b.addEventListener("click", () => commitMany("logo", (d) => {
        d.logo.icon = name;
        d.logo.src = d.logo.original = iconLogo(name);
        if (d.style.ecc === "L" || d.style.ecc === "M") d.style.ecc = "Q";
      }));
      box.appendChild(b);
    }
  }
  function iconLogo(name) {
    const c = doc.style.eyes.mode === "same" ? doc.style.fill.c1 : doc.style.eyes.mode === "each" ? doc.style.eyes.corners[0].frame : doc.style.eyes.frame;
    return I.logoDataUrl(name, c, C.luminance(c) > 0.45 ? "#17212B" : "#FFFFFF");
  }

  function readAsDataURL(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(fr.result);
      fr.onerror = () => rej(fr.error);
      fr.readAsDataURL(file);
    });
  }
  async function useLogoFile(file) {
    if (!file || !/^image\//.test(file.type)) { toast("Ese archivo no es una imagen. Usa PNG, JPG, SVG o WebP.", { error: true }); return; }
    if (file.size > 15 * 1024 * 1024) { toast("La imagen pesa más de 15 MB. Usa una más ligera.", { error: true }); return; }
    try {
      let src = await readAsDataURL(file);
      if (!(file.type === "image/svg+xml" && file.size < 300 * 1024)) src = await shrinkImage(src, 640);
      commitMany("logo", (d) => {
        d.logo.src = d.logo.original = src;
        d.logo.icon = "";
        if (d.style.ecc === "L" || d.style.ecc === "M") d.style.ecc = "H";
      });
      toast("Logo listo. Subimos la corrección a H para que se siga leyendo.");
    } catch (e) {
      console.error(e);
      toast("No se pudo abrir la imagen. Prueba con otro archivo.", { error: true });
    }
  }
  // Reduce la imagen a `max` px de lado. Las muy grandes (más de 25 MP) se reducen en dos pasos
  // para no bloquear la página. Con `photo`, se guarda en WebP (o JPEG) para no llenar el almacenamiento.
  function shrinkImage(src, max, photo) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        let source = img;
        let w = img.naturalWidth || max, h = img.naturalHeight || max;
        if (w * h > 25e6) {
          const k = Math.sqrt(16e6 / (w * h));
          const mid = document.createElement("canvas");
          mid.width = Math.round(w * k); mid.height = Math.round(h * k);
          mid.getContext("2d").drawImage(img, 0, 0, mid.width, mid.height);
          source = mid; w = mid.width; h = mid.height;
        }
        const s = Math.min(1, max / Math.max(w, h));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(w * s));
        c.height = Math.max(1, Math.round(h * s));
        c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
        if (!photo) return resolve(c.toDataURL("image/png"));
        const webp = c.toDataURL("image/webp", 0.85);
        const IS = window.QRS.imagestats;
        const fmt = IS.photoFormat(webp.startsWith("data:image/webp"), IS.hasAlpha(c.getContext("2d").getImageData(0, 0, c.width, c.height).data));
        resolve(fmt === "webp" ? webp : fmt === "png" ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  async function useBgImageFile(file) {
    if (!file || !/^image\/(png|jpeg|webp)$/.test(file.type)) { toast("Usa una imagen PNG, JPG o WebP para el fondo.", { error: true }); return; }
    if (file.size > 40 * 1024 * 1024) { toast("La imagen pesa más de 40 MB. Usa una más ligera.", { error: true }); return; }
    try {
      const url = URL.createObjectURL(file);
      const src = await shrinkImage(url, 1600, true).finally(() => URL.revokeObjectURL(url));
      commitMany("bg-image", (d) => { d.style.bg.image.src = src; });
    } catch (e) {
      console.error(e);
      toast("No se pudo abrir la imagen. Prueba con otro archivo.", { error: true });
    }
  }

  // Luminancia de la imagen de fondo ya atenuada, para el aviso de contraste. Se calcula sobre 64×64.
  let bgStats = { key: "", value: null };
  function bgStatsKey() {
    const b = doc.style.bg;
    if (!b.image.src || b.mode === "transparent") return "";
    const base = b.mode === "solid" ? b.c1 : b.stops[0].color;
    return b.image.src.length + ":" + b.image.src.slice(-48) + ":" + b.image.opacity + ":" + base;
  }
  async function refreshBgStats() {
    const key = bgStatsKey();
    if (key === bgStats.key) return;
    bgStats = { key, value: null };
    if (!key) return;
    try {
      const b = doc.style.bg;
      const img = await R.loadImage(b.image.src);
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, 64, 64);
      const value = window.QRS.imagestats.lumaStats(ctx.getImageData(0, 0, 64, 64).data, b.image.opacity, b.mode === "solid" ? b.c1 : b.stops[0].color);
      if (bgStats.key === key) { bgStats.value = value; renderChecks(); }
    } catch (e) { console.error(e); }
  }

  function wireLogo() {
    $("#logoFile").addEventListener("change", (e) => { useLogoFile(e.target.files[0]); e.target.value = ""; });
    $("#bgImageFile").addEventListener("change", (e) => { useBgImageFile(e.target.files[0]); e.target.value = ""; });
    $("#bgImageRemove").addEventListener("click", () => commitMany("bg-image", (d) => { d.style.bg.image.src = ""; }));
    $("#logoRemove").addEventListener("click", () => commitMany("logo", (d) => { d.logo.src = ""; d.logo.original = ""; d.logo.icon = ""; }));
    const mat = $("#mat");
    let depth = 0;
    const hasFiles = (e) => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes("Files");
    document.addEventListener("dragenter", (e) => { if (hasFiles(e)) { depth++; mat.classList.add("dragging"); } });
    document.addEventListener("dragleave", (e) => { if (hasFiles(e) && --depth <= 0) { depth = 0; mat.classList.remove("dragging"); } });
    document.addEventListener("dragover", (e) => { if (hasFiles(e)) e.preventDefault(); });
    document.addEventListener("drop", (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      mat.classList.remove("dragging");
      const f = e.dataTransfer.files[0];
      if (f) routeImage(f);
    });
    document.addEventListener("paste", (e) => {
      const item = Array.from((e.clipboardData && e.clipboardData.items) || []).find((i) => i.kind === "file" && /^image\//.test(i.type));
      if (!item) return;
      e.preventDefault();
      routeImage(item.getAsFile());
    });
  }
  // Con el lector abierto, una imagen soltada o pegada se lee; si no, se usa como logo.
  function routeImage(file) {
    if (hooks.readImage && $("#readDlg").open) hooks.readImage(file);
    else useLogoFile(file);
  }

  // =====================================================================
  // DIBUJO Y COMPROBACIONES
  // =====================================================================
  let renderSeq = 0;
  let fontWarned = false;
  let lastOut = null, lastBuilt = null, lastVerify = null, everRendered = false;
  let renderTimer = 0;
  function scheduleRender() { clearTimeout(renderTimer); renderTimer = setTimeout(renderNow, 80); }
  const scheduleVerify = debounce(runVerify, 450);

  // El logo que se dibuja (logo.src) sale del original con su forma, placa y borde.
  // Se recompone solo cuando cambia algo de eso; no es un paso de deshacer aparte.
  let logoKey = "";
  async function composeLogo() {
    const L = doc.logo;
    if (!L.original) { logoKey = ""; return; }
    const key = L.original + "|" + JSON.stringify([L.shape, L.plate, L.border]);
    if (key === logoKey && L.src) return;
    try {
      L.src = await window.QRS.logo.compose(L.original, { shape: L.shape, plate: L.plate, border: L.border });
      logoKey = key;
    } catch (e) {
      console.error(e);
      L.src = L.original;
    }
  }

  // Dibuja ya (cancelando el pendiente). Al terminar, lastOut corresponde al estado actual.
  async function renderNow() {
    clearTimeout(renderTimer);
    const seq = ++renderSeq;
    const built = E.build(doc.type, contentOf(doc.type));
    lastBuilt = built;
    showFieldErrors(built.errors);
    updateRaw(built);

    if (doc.logo.icon && doc.logo.src) doc.logo.original = iconLogo(doc.logo.icon);
    await composeLogo();
    if (seq !== renderSeq) return;

    if (!built.valid) {
      const first = Object.values(built.errors)[0];
      setEmpty("Falta un dato", first || "Completa el formulario para ver el código.");
      lastOut = null;
      renderChecks();
      return;
    }
    try {
      const out = await R.compose(doc, built.data);
      if (seq !== renderSeq) return;
      out.data = built.data; // lo que debe leer la prueba de lectura para esta imagen
      lastOut = out;
      everRendered = true;
      if (out.fontFallback && !fontWarned) { fontWarned = true; toast("No se pudo cargar la fuente; se usa la predeterminada.", { error: true }); }
      const img = $("#preview");
      img.src = R.svgDataUrl(out.svg);
      img.alt = tr("Código QR: {0}", built.label);
      $("#miniPreview img").src = img.src;
      setEmpty(null);
      renderMeta(out, built);
      lastVerify = { state: "wait" };
      renderChecks();
      scheduleVerify();
    } catch (e) {
      if (seq !== renderSeq) return;
      console.error(e);
      lastOut = null;
      setEmpty(e.code === "overflow" ? "No cabe tanto contenido" : "No se pudo dibujar", e.code === "overflow" ? e.message : "Revisa el logo o cambia de forma y vuelve a intentarlo.");
      renderChecks();
    }
  }

  function setEmpty(title, text) {
    const sheet = $("#sheet");
    const empty = $("#emptyState");
    if (!title) { empty.hidden = true; sheet.hidden = false; sheet.classList.remove("stale"); syncExportUI(); return; }
    $("#emptyTitle").textContent = title;
    $("#emptyText").textContent = text;
    empty.hidden = false;
    sheet.hidden = !everRendered;
    sheet.classList.add("stale");
    $("#matMeta").innerHTML = "";
    syncExportUI();
  }

  function renderMeta(out, built) {
    const bytes = new TextEncoder().encode(built.data).length;
    const items = [["Versión", out.version], ["Módulos", out.moduleCount + " × " + out.moduleCount], ["Datos", bytes === 1 ? tr("{0} byte", bytes) : tr("{0} bytes", bytes)], ["Corrección", doc.style.ecc]];
    $("#matMeta").innerHTML = items.map(([k, v]) => "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>").join("");
  }

  function updateRaw(built) {
    $("#rawData").textContent = built.valid ? built.data : "Todavía no hay contenido válido.";
    $("#rawMeta").textContent = built.valid ? tr("{0} bytes. Esto es exactamente lo que leerá el teléfono.", new TextEncoder().encode(built.data).length) : "";
  }

  function colorsForChecks() {
    const st = doc.style;
    const fg = st.fill.mode === "solid" ? [st.fill.c1] : st.fill.stops.map((s) => s.color);
    if (st.eyes.mode === "custom") fg.push(st.eyes.frame, st.eyes.dot);
    if (st.eyes.mode === "each") st.eyes.corners.forEach((c) => fg.push(c.frame, c.dot));
    let bg;
    const filledFrame = ["border", "label-bottom", "label-top", "bubble", "wifi-card", "table-tent", "sticker"].includes(doc.frame.type);
    if (st.bg.mode === "transparent") bg = filledFrame ? ["#FFFFFF"] : null;
    else bg = st.bg.mode === "solid" ? [st.bg.c1] : st.bg.stops.map((s) => s.color);
    return { fg, bg };
  }

  function renderChecks() {
    const list = $("#checks");
    list.innerHTML = "";
    if (!lastOut) {
      list.appendChild(checkItem({ level: "wait", title: "Esperando contenido", detail: "Cuando el formulario esté completo, revisaremos si el código se puede leer." }));
      return;
    }
    const { fg, bg } = colorsForChecks();
    const dotScale = R.canScale(doc.style) ? doc.style.dotScale : 1;
    if (bgStatsKey() !== bgStats.key) refreshBgStats();
    const bgImage = bgStatsKey() && bgStats.value ? bgStats.value : null;
    const items = C.analyze({ fg, bg, ecc: doc.style.ecc, logo: doc.logo.src ? doc.logo.size : 0, quiet: doc.style.quiet, moduleCount: lastOut.moduleCount, dotScale, bgImage });
    list.appendChild(checkItem(readingCheck()));
    items.forEach((c) => list.appendChild(checkItem(c)));
  }

  function readingCheck() {
    const v = lastVerify || { state: "wait" };
    if (v.state === "wait") return { level: "wait", title: "Probando lectura", detail: "Leyendo el código con un lector de prueba." };
    if (v.ok === null) return { level: "wait", title: "Prueba de lectura no disponible", detail: "Escanéalo con tu teléfono antes de imprimir." };
    if (v.ok) return { level: "ok", title: "Se lee correctamente", detail: "El lector de prueba lo leyó y el contenido coincide. Aun así, pruébalo con tu teléfono." };
    if (v.reason === "mismatch") return { level: "bad", title: "Se lee otro contenido", detail: "El lector obtuvo un texto distinto. Sube la corrección o simplifica el diseño." };
    return { level: "warn", title: "El lector de prueba no pudo leerlo", detail: "Los teléfonos leen más que este lector, pero revisa los avisos y prueba con tu cámara.", fix: doc.style.ecc !== "H" ? { label: "Subir corrección a H", action: "ecc-h" } : null };
  }

  function checkItem(c) {
    const li = document.createElement("li");
    li.className = "check-item";
    li.dataset.level = c.level;
    const icon = { ok: "check", warn: "alert", bad: "cross", wait: "scan" }[c.level];
    li.innerHTML = I.svg(icon) + '<p class="check-title"></p><p class="check-detail"></p>';
    $(".check-title", li).textContent = c.title;
    $(".check-detail", li).textContent = c.detail;
    if (c.fix) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn-quiet check-fix";
      b.textContent = c.fix.label;
      b.addEventListener("click", () => applyFix(c.fix.action));
      li.appendChild(b);
    }
    return li;
  }

  function applyFix(action) {
    commitMany("fix-" + action, (d) => {
      if (action === "ecc-h") d.style.ecc = "H";
      if (action === "quiet-4") d.style.quiet = 4;
      if (action === "bg-image-soft") d.style.bg.image.opacity = 0.2;
      if (action === "colors-default") {
        d.style.fill = Object.assign(d.style.fill, { mode: "solid", c1: "#17212B" });
        d.style.bg = Object.assign(d.style.bg, { mode: "solid", c1: "#FFFFFF" });
        d.style.eyes.mode = "same";
      }
      if (action === "colors-swap") swapColors(d);
    });
  }
  function swapColors(d) {
    const f = d.style.fill, b = d.style.bg;
    if (b.mode === "transparent") b.mode = "solid";
    [f.c1, b.c1] = [b.c1, f.c1];
    [f.stops, b.stops] = [b.stops, f.stops];
  }

  async function runVerify() {
    if (!lastOut) return;
    const out = lastOut;
    try {
      const r = await R.verify(out, out.data);
      if (out !== lastOut) return;
      lastVerify = { state: "done", ok: r.ok, reason: r.reason };
    } catch (e) {
      console.error(e);
      lastVerify = { state: "done", ok: null };
    }
    renderChecks();
    return lastVerify;
  }

  async function scanNow() {
    if (!lastOut) { toast("Completa el contenido para probar la lectura.", { error: true }); return; }
    const sheet = $("#sheet");
    sheet.classList.remove("scanning");
    void sheet.offsetWidth;
    sheet.classList.add("scanning");
    const [v] = await Promise.all([runVerify(), new Promise((r) => setTimeout(r, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1100))]);
    sheet.classList.remove("scanning");
    if (!v) return;
    if (v.ok) toast("Se lee correctamente");
    else if (v.ok === false) toast(v.reason === "mismatch" ? "Se lee otro contenido. Revisa los avisos." : "El lector de prueba no pudo leerlo. Revisa los avisos.", { error: true });
  }

  // =====================================================================
  // EXPORTAR
  // =====================================================================
  const FORMAT_LABEL = { png: "PNG", jpg: "JPG", webp: "WebP", svg: "SVG", pdf: "PDF", eps: "EPS" };
  function syncExportUI() {
    $$("[data-pref=format]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.value === prefs.format));
    const raster = ["png", "jpg", "webp"].includes(prefs.format);
    const printRaster = raster && prefs.format !== "webp" && prefs.dpi > 72;
    $("#dpiField").hidden = !(prefs.format === "png" || prefs.format === "jpg");
    $("#sizeField").hidden = !raster || printRaster;
    $("#physField").hidden = !(printRaster || prefs.format === "pdf" || prefs.format === "eps");
    // WebP no guarda ppp: solo se ofrece en modo Pantalla.
    $('[data-pref=format][data-value="webp"]').hidden = prefs.dpi > 72;
    const isPdf = prefs.format === "pdf";
    const outer = window.QRS.bleed.outerColor(doc);
    $("#bleedField").hidden = $("#marksField").hidden = !isPdf;
    $("#exportBleed").disabled = !outer;
    $("#bleedNote").hidden = !isPdf || !!outer;
    $("#vectorNote").hidden = prefs.format !== "svg" && prefs.format !== "eps";
    $("#vectorNote").textContent = prefs.format === "eps" ? "Vectorial, con el texto en curvas: listo para imprenta" : "Vectorial: nítido a cualquier tamaño";
    $("#downloadBtn span").textContent = "Descargar " + FORMAT_LABEL[prefs.format];
    const ok = !!lastOut;
    ["#downloadBtn", "#copyBtn", "#shareBtn", "#saveBtn"].forEach((s) => { $(s).disabled = !ok; });
    $("#fileName").placeholder = autoName();
  }
  const savePrefs = debounce(() => store.set(K.prefs, prefs), 300);

  function slug(s) {
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/^https?:\/\//, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
  }
  function autoName() {
    return "qr-" + (slug(lastBuilt && lastBuilt.valid ? lastBuilt.label : "") || "codigo");
  }
  function fileBase() {
    return B.safeName((prefs.name || "").trim() || autoName());
  }

  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // opts.screen: tamaño de pantalla (compartir), sin los ajustes de imprenta del panel.
  async function makeFile(fmt, opts = {}) {
    const out = lastOut;
    const base = fileBase();
    if (fmt === "svg") return new File([out.svg], base + ".svg", { type: "image/svg+xml" });
    if (fmt === "eps") return new File([await epsText(out, doc, base)], base + ".eps", { type: "application/postscript" });
    if (fmt === "pdf") {
      if (!window.jspdf) throw new Error("El módulo de PDF aún se está cargando. Inténtalo de nuevo.");
      const wMm = Math.max(10, Math.min(600, Un.toMm(prefs.physical, prefs.unit) || 50));
      const hMm = (wMm * out.height) / out.width;
      const px = Math.min(4000, Math.max(600, Math.round((wMm / 25.4) * 300)));
      const canvas = await R.rasterize(out, px, null);
      // Sangrado: el color exterior del diseño se extiende más allá del corte; las marcas van fuera.
      const outer = window.QRS.bleed.outerColor(doc);
      const bleedMm = outer ? Number(prefs.bleedMm) || 0 : 0;
      const box = window.QRS.bleed.pageBox({ wMm, hMm, bleedMm, marks: !!prefs.cropMarks });
      const pdf = new window.jspdf.jsPDF({ unit: "mm", format: [box.pageW, box.pageH], orientation: box.pageH > box.pageW ? "portrait" : "landscape" });
      pdf.setProperties({ title: base, creator: "QR Studio" });
      if (bleedMm) {
        pdf.setFillColor(outer);
        pdf.rect(box.artX - bleedMm, box.artY - bleedMm, wMm + 2 * bleedMm, hMm + 2 * bleedMm, "F");
      }
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", box.artX, box.artY, wMm, hMm, undefined, "FAST");
      if (box.marks.length) {
        pdf.setDrawColor(0, 0, 0);
        pdf.setLineWidth(0.25 * 25.4 / 72); // 0,25 pt
        for (const m of box.marks) pdf.line(m.x1, m.y1, m.x2, m.y2);
      }
      return new File([pdf.output("blob")], base + ".pdf", { type: "application/pdf" });
    }
    const dpiOn = !opts.screen && fmt !== "webp" && prefs.dpi > 72;
    const size = opts.screen ? 1024 : dpiOn ? Un.pxFor(prefs.physical, prefs.unit, prefs.dpi) : Number(prefs.size) || 1024;
    if (Math.max(size, (size * out.height) / out.width) > MAX_PX) throw new Error(TOO_BIG);
    const mime = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" }[fmt];
    const canvas = await R.rasterize(out, size, fmt === "jpg" ? "#FFFFFF" : null);
    // Si el lienzo no se puede convertir (Safari en iPhone limita su área), un aviso claro en vez de una imagen en blanco.
    let blob = await R.canvasToBlob(canvas, mime, 0.95).catch(() => { throw new Error(TOO_BIG); });
    let ext = fmt;
    if (blob.type !== mime) { ext = "png"; toast("Tu navegador no crea WebP; se descargó en PNG."); }
    if (dpiOn && (blob.type === "image/png" || blob.type === "image/jpeg")) {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const D = window.QRS.dpi;
      blob = new Blob([blob.type === "image/png" ? D.setPngDpi(bytes, prefs.dpi) : D.setJpegDpi(bytes, prefs.dpi)], { type: blob.type });
    }
    return new File([blob], base + "." + ext, { type: blob.type });
  }

  // ---------- EPS ----------
  // opentype.js (170 KB) solo se descarga la primera vez que alguien exporta en EPS.
  let opentypeReady = null;
  function loadOpentype() {
    if (window.opentype) return Promise.resolve();
    if (!opentypeReady) {
      opentypeReady = new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "./js/vendor/opentype.min.js";
        s.onload = resolve;
        s.onerror = () => { opentypeReady = null; reject(new Error("No se pudo cargar el módulo de EPS. Revisa la conexión e inténtalo de nuevo.")); };
        document.head.appendChild(s);
      });
    }
    return opentypeReady;
  }
  const epsFonts = {};
  async function epsFont(family) {
    const f = window.QRS.fonts.LIST.find((x) => x.family === family) || window.QRS.fonts.LIST[0];
    if (!epsFonts[f.id]) {
      await loadOpentype();
      epsFonts[f.id] = window.QRS.fonts.woffBuffer(f.id).then((buf) => window.opentype.parse(buf));
      epsFonts[f.id].catch(() => { delete epsFonts[f.id]; });
    }
    return epsFonts[f.id];
  }
  // Color sobre el que se mezclan las imágenes (EPS no tiene transparencia).
  function epsBase(d) {
    const bg = d.style.bg;
    return bg.mode === "transparent" ? "#FFFFFF" : bg.mode === "solid" ? bg.c1 : bg.stops[0].color;
  }
  // EPS no tiene transparencia: con un degradado de fondo y una imagen encima, la tarjeta (fondo + imagen)
  // se convierte en una sola imagen para que el degradado se siga viendo a través de la foto.
  async function flattenCard(svg, d) {
    const bg = d.style.bg;
    if (bg.mode === "solid" || bg.mode === "transparent" || !bg.image.src) return svg;
    const doc2 = new DOMParser().parseFromString(svg, "image/svg+xml");
    const g = doc2.getElementById("qrs-card");
    const rect = g && g.querySelector("rect");
    if (!rect) return svg;
    const x = rect.getAttribute("x"), y = rect.getAttribute("y"), w = rect.getAttribute("width"), h = rect.getAttribute("height");
    const defs = doc2.querySelector("defs");
    const ser = new XMLSerializer();
    const cardSvg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + w + '" height="' + h + '" viewBox="' + x + " " + y + " " + w + " " + h + '">' +
      (defs ? ser.serializeToString(defs) : "") + ser.serializeToString(g) + "</svg>";
    const canvas = await R.rasterize({ svg: cardSvg, width: Number(w), height: Number(h) }, 1200, null);
    const img = doc2.createElementNS("http://www.w3.org/2000/svg", "image");
    for (const [k, v] of [["href", canvas.toDataURL("image/png")], ["x", x], ["y", y], ["width", w], ["height", h], ["preserveAspectRatio", "none"]]) img.setAttribute(k, v);
    g.replaceChildren(img);
    return ser.serializeToString(doc2.documentElement);
  }
  async function epsText(out, d, title) {
    await loadOpentype();
    const widthPt = (Un.toMm(prefs.physical, prefs.unit) / 25.4) * 72;
    return window.QRS.eps.fromSvg(await flattenCard(out.svg, d), { widthPt, getFont: epsFont, baseColor: epsBase(d), title });
  }

  // Antes de exportar, dibuja con el estado actual para no usar una imagen desfasada.
  async function requireCode() {
    await renderNow();
    if (lastOut) return true;
    showAllErrors = true;
    showFieldErrors(lastBuilt ? lastBuilt.errors : {});
    const bad = $("#contentForm .invalid input, #contentForm .invalid textarea, #contentForm .invalid select");
    if (bad) bad.focus();
    toast("Completa los datos marcados para crear el código.", { error: true });
    return false;
  }

  // Si la prueba de lectura falló, pregunta antes de exportar. Avisa, no bloquea.
  async function confirmReadable() {
    if (!lastOut) return true;
    let v = lastVerify;
    if (!v || v.state === "wait") v = (await runVerify()) || lastVerify;
    if (!v || v.state !== "done" || v.ok !== false) return true;
    const dlg = $("#unreadableDlg");
    dlg.returnValue = "";
    dlg.showModal();
    $("#unreadableBack").focus();
    const value = await new Promise((resolve) => dlg.addEventListener("close", () => resolve(dlg.returnValue), { once: true }));
    return value === "anyway";
  }

  async function download() {
    if (!(await requireCode()) || !(await confirmReadable())) return;
    const btn = $("#downloadBtn");
    btn.disabled = true;
    try {
      const file = await makeFile(prefs.format);
      downloadBlob(file, file.name);
      toast(tr("Descargado {0}", file.name));
    } catch (e) {
      if (e.message !== TOO_BIG) console.error(e);
      toast(e.message || "No se pudo crear el archivo.", { error: true });
    } finally { btn.disabled = !lastOut; }
  }

  async function copyImage() {
    if (!(await requireCode()) || !(await confirmReadable())) return;
    if (!navigator.clipboard || !window.ClipboardItem) { toast("Tu navegador no permite copiar imágenes. Usa Descargar.", { error: true }); return; }
    try {
      const out = lastOut;
      const blob = R.rasterize(out, 1024, null).then((c) => R.canvasToBlob(c, "image/png"));
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      toast("Imagen copiada. Pégala donde quieras.");
    } catch (e) {
      console.error(e);
      toast("No se pudo copiar. Usa Descargar.", { error: true });
    }
  }

  async function share() {
    if (!(await requireCode()) || !(await confirmReadable())) return;
    try {
      const file = await makeFile("png", { screen: true });
      await navigator.share({ files: [file], title: "Código QR" });
    } catch (e) {
      if (e && e.name === "AbortError") return;
      toast("No se pudo compartir.", { error: true });
    }
  }

  function wireExport() {
    $("#fmtSeg").addEventListener("click", (e) => {
      const b = e.target.closest("[data-pref=format]");
      if (!b) return;
      prefs.format = b.dataset.value;
      savePrefs();
      syncExportUI();
    });
    const size = $("#exportSize"), name = $("#fileName"), dpi = $("#exportDpi"), phys = $("#exportPhysical"), unit = $("#exportUnit");
    size.value = String(prefs.size);
    dpi.value = String(prefs.dpi);
    phys.value = prefs.physical;
    unit.value = prefs.unit;
    name.value = prefs.name;
    size.addEventListener("change", () => { prefs.size = Number(size.value); savePrefs(); });
    const bleed = $("#exportBleed"), marks = $("#exportMarks");
    bleed.value = String(prefs.bleedMm);
    marks.checked = !!prefs.cropMarks;
    bleed.addEventListener("change", () => { prefs.bleedMm = Number(bleed.value); savePrefs(); });
    marks.addEventListener("change", () => { prefs.cropMarks = marks.checked; savePrefs(); });
    dpi.addEventListener("change", () => { prefs.dpi = Number(dpi.value); savePrefs(); syncExportUI(); });
    phys.addEventListener("input", () => { const v = Number(phys.value); if (v > 0) { prefs.physical = v; savePrefs(); } });
    // Al cambiar de unidad se convierte la medida, no se reinterpreta.
    unit.addEventListener("change", () => {
      const mm = Un.toMm(prefs.physical, prefs.unit);
      prefs.unit = unit.value;
      prefs.physical = Math.round(Un.fromMm(mm, prefs.unit) * 100) / 100;
      phys.value = prefs.physical;
      savePrefs();
    });
    name.addEventListener("input", () => { prefs.name = name.value; savePrefs(); });
    $("#downloadBtn").addEventListener("click", download);
    $("#copyBtn").addEventListener("click", copyImage);
    $("#shareBtn").addEventListener("click", share);
    try {
      if (navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.png", { type: "image/png" })] })) $("#shareBtn").hidden = false;
    } catch (_) {}
    $("#scanBtn").addEventListener("click", scanNow);
    $("#swapFill").addEventListener("click", () => commitMany("swap", swapColors));
    $("#resetDesign").addEventListener("click", () => commitMany("reset", (d) => {
      d.style = clone(DEFAULT_DOC.style);
      d.logo = clone(DEFAULT_DOC.logo);
      d.frame = clone(DEFAULT_DOC.frame);
    }));
  }

  // =====================================================================
  // BIBLIOTECA
  // =====================================================================
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  function cleanItem(it) {
    if (!it || typeof it !== "object" || !it.doc || typeof it.doc !== "object") return null;
    const now = Date.now();
    return {
      id: typeof it.id === "string" && it.id ? it.id.slice(0, 40) : uid(),
      name: typeof it.name === "string" && it.name.trim() ? it.name.slice(0, 60) : "Sin nombre",
      doc: cleanDoc(it.doc),
      thumb: typeof it.thumb === "string" && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(it.thumb) ? it.thumb : "",
      label: typeof it.label === "string" ? it.label.slice(0, 80) : "",
      created: Number(it.created) || now,
      updated: Number(it.updated) || now
    };
  }
  let library = (() => {
    const raw = store.get(K.lib, []);
    const seen = new Set();
    return (Array.isArray(raw) ? raw : []).map(cleanItem).filter((it) => {
      if (!it) return false;
      if (seen.has(it.id)) it.id = uid();
      seen.add(it.id);
      return true;
    });
  })();

  function persistLibrary() {
    const ok = store.set(K.lib, library);
    if (!ok) toast("El navegador no tiene más espacio. Borra códigos que no uses o exporta la biblioteca.", { error: true });
    $("#libCount").textContent = library.length;
    return ok;
  }

  async function thumbnailOf(d, data) {
    const out = await R.compose(d, data);
    const c = await R.rasterize(out, 160, null);
    return c.toDataURL("image/png");
  }

  let saveMode = "save", renameId = null;
  async function openSave() {
    if (!(await requireCode())) return;
    saveMode = "save";
    const existing = library.find((i) => i.id === currentLibId);
    $("#saveTitle").textContent = "Guardar en la biblioteca";
    $("#saveUpdate").textContent = "Guardar cambios";
    $("#saveName").value = existing ? existing.name : (lastBuilt.label || "Mi código");
    $("#saveUpdate").hidden = !existing;
    $("#saveAsNew").hidden = false;
    $("#saveAsNew").textContent = existing ? "Guardar como nuevo" : "Guardar";
    $("#saveAsNew").className = existing ? "btn" : "btn btn-primary";
    $("#saveDlg").showModal();
    $("#saveName").select();
  }
  function openRename(id) {
    const item = library.find((i) => i.id === id);
    if (!item) return;
    saveMode = "rename";
    renameId = id;
    $("#saveTitle").textContent = "Cambiar nombre";
    $("#saveName").value = item.name;
    $("#saveUpdate").hidden = false;
    $("#saveUpdate").textContent = "Cambiar nombre";
    $("#saveAsNew").hidden = true;
    $("#saveDlg").showModal();
    $("#saveName").select();
  }

  async function onSaveSubmit(e) {
    e.preventDefault();
    const name = $("#saveName").value.trim();
    if (!name) { $("#saveName").focus(); return; }
    const action = e.submitter ? e.submitter.value : "new";
    $("#saveDlg").close();
    $("#saveUpdate").textContent = "Guardar cambios";
    if (saveMode === "rename") {
      const item = library.find((i) => i.id === renameId);
      if (item) { item.name = name; persistLibrary(); renderLibrary(); toast("Nombre cambiado"); }
      return;
    }
    try {
      const thumb = await thumbnailOf(doc, lastBuilt.data);
      const now = Date.now();
      if (action === "update" && currentLibId) {
        const item = library.find((i) => i.id === currentLibId);
        Object.assign(item, { name, doc: clone(doc), thumb, label: lastBuilt.label, updated: now });
      } else {
        const item = { id: uid(), name, doc: clone(doc), thumb, label: lastBuilt.label, created: now, updated: now };
        library.unshift(item);
        currentLibId = item.id;
      }
      if (persistLibrary()) toast(tr("Guardado «{0}»", name));
      renderLibrary();
    } catch (err) {
      console.error(err);
      toast("No se pudo guardar.", { error: true });
    }
  }

  const fmtDate = (ms) => new Date(ms).toLocaleDateString(window.QRS.i18n.locale(), { day: "numeric", month: "short", year: "numeric" });

  function renderLibrary() {
    $("#libCount").textContent = library.length;
    const q = $("#libSearch").value.trim().toLowerCase();
    const items = library.filter((i) => !q || (i.name + " " + (i.label || "")).toLowerCase().includes(q));
    const list = $("#libList");
    list.innerHTML = "";
    $("#libEmpty").hidden = library.length > 0;
    if (library.length && !items.length) {
      const li = document.createElement("li");
      li.className = "lib-empty";
      li.textContent = tr("Nada coincide con «{0}».", q);
      list.appendChild(li);
    }
    for (const item of items) {
      const li = document.createElement("li");
      li.className = "lib-item";
      const type = E.TYPES[item.doc.type];
      li.innerHTML = '<img alt=""><button type="button" class="lib-open"><span class="lib-name"></span><span class="lib-sub"></span></button>' +
        '<div class="lib-actions">' +
        '<button type="button" class="icon-btn" data-act="download" data-icon="download" aria-label="Descargar PNG" title="Descargar PNG"></button>' +
        '<button type="button" class="icon-btn" data-act="duplicate" data-icon="duplicate" aria-label="Duplicar" title="Duplicar"></button>' +
        '<button type="button" class="icon-btn" data-act="rename" data-icon="pencil" aria-label="Cambiar nombre" title="Cambiar nombre"></button>' +
        '<button type="button" class="icon-btn danger" data-act="delete" data-icon="trash" aria-label="Eliminar" title="Eliminar"></button></div>';
      $("img", li).src = item.thumb || "";
      $(".lib-name", li).textContent = item.name;
      $(".lib-sub", li).textContent = (type ? type.label : "") + ", " + fmtDate(item.updated || item.created);
      $(".lib-open", li).setAttribute("aria-label", tr("Abrir {0}", item.name));
      $(".lib-open", li).addEventListener("click", () => openItem(item.id));
      li.addEventListener("click", (e) => {
        const b = e.target.closest("[data-act]");
        if (!b) return;
        const act = b.dataset.act;
        if (act === "rename") openRename(item.id);
        if (act === "duplicate") duplicateItem(item.id);
        if (act === "delete") deleteItem(item.id);
        if (act === "download") downloadItem(item.id);
      });
      hydrateIcons(li);
      list.appendChild(li);
    }
  }

  function openItem(id) {
    const item = library.find((i) => i.id === id);
    if (!item) return;
    checkpoint("open");
    doc = cleanDoc(clone(item.doc));
    currentLibId = id;
    $("#libraryDlg").close();
    docReplaced();
    toast(tr("Abierto «{0}». Ctrl+Z para volver.", item.name));
  }
  function duplicateItem(id) {
    const item = library.find((i) => i.id === id);
    if (!item) return;
    const copy = Object.assign(clone(item), { id: uid(), name: tr("{0} (copia)", item.name), created: Date.now(), updated: Date.now() });
    library.splice(library.indexOf(item) + 1, 0, copy);
    persistLibrary();
    renderLibrary();
  }
  function deleteItem(id) {
    const idx = library.findIndex((i) => i.id === id);
    if (idx < 0) return;
    const [item] = library.splice(idx, 1);
    if (currentLibId === id) currentLibId = null;
    persistLibrary();
    renderLibrary();
    toast(tr("Eliminado «{0}»", item.name), { action: { label: "Deshacer", run: () => { library.splice(idx, 0, item); persistLibrary(); renderLibrary(); } } });
  }
  async function downloadItem(id) {
    const item = library.find((i) => i.id === id);
    if (!item) return;
    const d = cleanDoc(clone(item.doc));
    const built = E.build(d.type, d.content[d.type]);
    if (!built.valid) { toast("Este código tiene datos incompletos. Ábrelo para corregirlo.", { error: true }); return; }
    try {
      const out = await R.compose(d, built.data);
      const c = await R.rasterize(out, Number(prefs.size) || 1024, null);
      downloadBlob(await R.canvasToBlob(c, "image/png"), B.safeName(item.name) + ".png");
    } catch (e) {
      console.error(e);
      toast(e.message || "No se pudo crear la imagen.", { error: true });
    }
  }

  function exportLibrary() {
    if (!library.length) { toast("La biblioteca está vacía."); return; }
    const blob = new Blob([JSON.stringify({ app: "qr-studio", version: 2, exported: new Date().toISOString(), items: library }, null, 2)], { type: "application/json" });
    downloadBlob(blob, "biblioteca-qr-studio.json");
  }
  async function importLibrary(file) {
    try {
      const data = JSON.parse(await file.text());
      const items = Array.isArray(data) ? data : data.items;
      if (!Array.isArray(items)) throw new Error("formato");
      const ids = new Set(library.map((i) => i.id));
      let n = 0;
      for (const raw of items) {
        if (!raw || !raw.doc || !E.TYPES[raw.doc.type]) continue;
        const it = cleanItem(raw);
        if (ids.has(it.id)) it.id = uid();
        ids.add(it.id);
        library.push(it);
        n++;
      }
      persistLibrary();
      renderLibrary();
      toast(n ? tr("Importados {0} códigos", n) : tr("El archivo no tenía códigos válidos."), { error: !n });
    } catch (e) {
      toast("Ese archivo no es una biblioteca de QR Studio.", { error: true });
    }
  }

  function wireLibrary() {
    $("#libraryBtn").addEventListener("click", () => { renderLibrary(); $("#libraryDlg").showModal(); });
    $("#libSearch").addEventListener("input", renderLibrary);
    $("#libExport").addEventListener("click", exportLibrary);
    $("#libImport").addEventListener("change", (e) => { if (e.target.files[0]) importLibrary(e.target.files[0]); e.target.value = ""; });
    $("#saveBtn").addEventListener("click", openSave);
    $("#saveForm").addEventListener("submit", onSaveSubmit);
    $("#libCount").textContent = library.length;
  }

  // =====================================================================
  // LOTE
  // =====================================================================
  let batchFmt = "png", batchCancel = false, batchRunning = false;
  // Dos modos: lista simple (un contenido por línea, el tipo actual) o CSV con columnas
  // que rellenan los campos de cualquier tipo, el nombre del archivo y el texto del marco.
  let batchMode = "list";
  const csvState = { headers: [], rows: [], map: [], type: "" };
  const BATCH_SPECIAL = [["_name", "Nombre del archivo"], ["_frameText", "Texto del marco"], ["_frameText2", "Subtítulo del marco"]];

  function batchItems() {
    if (batchMode === "csv") {
      if (!csvState.rows.length) return [];
      return B.buildRows(csvState.rows, csvState.map, csvState.type, E).ok.map((r) => Object.assign({ type: csvState.type }, r));
    }
    return B.parseBatch($("#batchText").value, { namesInFirstColumn: $("#batchNames").checked });
  }

  function parseCsvInput() {
    const all = B.parseCsv($("#batchCsv").value);
    const headers = all[0] || [];
    const type = $("#batchType").value;
    // Si cambian los encabezados o el tipo, se vuelve a asignar cada columna automáticamente.
    if (JSON.stringify(headers) !== JSON.stringify(csvState.headers) || type !== csvState.type) {
      csvState.map = B.autoMap(headers, E.TYPES[type].fields);
    }
    Object.assign(csvState, { headers, rows: all.slice(1), type });
    renderCsvMap();
    updateBatchSummary();
  }

  function renderCsvMap() {
    const box = $("#batchMap");
    box.innerHTML = "";
    $("#batchMapBox").hidden = !csvState.headers.length;
    const fields = E.TYPES[csvState.type].fields;
    csvState.headers.forEach((h, i) => {
      const label = document.createElement("label");
      label.className = "mini-field";
      const span = document.createElement("span");
      span.textContent = h || tr("Columna {0}", i + 1);
      const sel = document.createElement("select");
      const opts = [["", "No usar"], ...fields.map((f) => [f.key, f.label]), ...BATCH_SPECIAL];
      for (const [v, t] of opts) { const o = document.createElement("option"); o.value = v; o.textContent = t; sel.appendChild(o); }
      sel.value = csvState.map[i] || "";
      sel.addEventListener("change", () => { csvState.map[i] = sel.value || null; updateBatchSummary(); });
      label.append(span, sel);
      box.appendChild(label);
    });
  }

  function updateBatchSummary() {
    const items = batchItems();
    const errBox = $("#batchErrors");
    errBox.hidden = true;
    errBox.innerHTML = "";
    if (batchMode === "csv") {
      const res = csvState.rows.length ? B.buildRows(csvState.rows, csvState.map, csvState.type, E) : { ok: [], errors: [] };
      const n = res.ok.length, m = res.errors.length;
      $("#batchSummary").textContent = !csvState.rows.length ? "Pega o sube un CSV con encabezados y al menos una fila."
        : tr("{0}. Se usará el diseño actual.", [n === 1 ? tr("1 código listo") : tr("{0} códigos listos", n)].concat(m ? [m === 1 ? tr("1 fila con errores") : tr("{0} filas con errores", m)] : []).join(", "));
      if (m) {
        for (const e of res.errors.slice(0, 20)) { const li = document.createElement("li"); li.textContent = tr("Fila {0}: {1}", e.row, tr(e.message)); errBox.appendChild(li); }
        if (m > 20) { const li = document.createElement("li"); li.textContent = tr("Y {0} más.", m - 20); errBox.appendChild(li); }
        errBox.hidden = false;
      }
    } else {
      $("#batchSummary").textContent = items.length ? (items.length === 1 ? tr("{0} código listo. Se usará el diseño actual.", items.length) : tr("{0} códigos listos. Se usará el diseño actual.", items.length)) : tr("Escribe al menos un contenido.");
    }
    $("#batchRun").disabled = !items.length || batchRunning;
    $("#batchRun span").textContent = items.length ? tr("Descargar ZIP con {0}", items.length) : tr("Descargar ZIP");
  }

  async function runBatch() {
    const items = batchItems();
    if (!items.length || !(await confirmReadable())) return;
    if (items.length > 500) { toast("El máximo por lote es 500 códigos.", { error: true }); return; }
    batchRunning = true; batchCancel = false;
    const prog = $("#batchProgress");
    prog.hidden = false; prog.max = items.length; prog.value = 0;
    $("#batchRun").disabled = true;
    const files = [], used = new Set(), failed = [];
    const size = Number($("#batchSize").value) || 1024;
    for (const it of items) {
      if (batchCancel) break;
      try {
        // Con columnas, cada fila es un documento propio: su tipo, sus campos y su texto del marco.
        let d = doc;
        if (it.type) {
          d = clone(doc);
          d.type = it.type;
          d.content[it.type] = Object.assign({}, E.TYPES[it.type].defaults || {}, it.fields);
          if (it.frameText) d.frame.text = it.frameText.slice(0, 28);
          if (it.frameText2) d.frame.text2 = it.frameText2.slice(0, 40);
        }
        const out = await R.compose(d, it.data);
        const name = B.safeName(it.name, used);
        if (batchFmt === "svg") files.push({ name: name + ".svg", data: new TextEncoder().encode(out.svg) });
        else if (batchFmt === "eps") files.push({ name: name + ".eps", data: new TextEncoder().encode(await epsText(out, d, name)) });
        else {
          const c = await R.rasterize(out, size, null);
          const blob = await R.canvasToBlob(c, "image/png");
          files.push({ name: name + ".png", data: new Uint8Array(await blob.arrayBuffer()) });
        }
      } catch (e) { failed.push(it.name); }
      prog.value++;
      $("#batchSummary").textContent = tr("Creando {0} de {1}…", prog.value, items.length);
    }
    batchRunning = false;
    prog.hidden = true;
    if (!batchCancel && files.length) {
      downloadBlob(new Blob([Z.makeZip(files)], { type: "application/zip" }), "codigos-qr.zip");
      toast(tr("ZIP con {0} códigos descargado", files.length));
    }
    $("#batchSummary").textContent = failed.length ? tr("No cupieron {0}: {1}", failed.length, failed.slice(0, 5).join(", ") + (failed.length > 5 ? "…" : "")) : "";
    if (!failed.length) updateBatchSummary(); else $("#batchRun").disabled = false;
  }

  function setBatchMode(mode) {
    batchMode = mode;
    $$("[data-batch-mode]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.batchMode === mode)));
    $("#batchListBox").hidden = mode !== "list";
    $("#batchCsvBox").hidden = mode !== "csv";
    if (mode === "csv") parseCsvInput(); else updateBatchSummary();
  }

  function wireBatch() {
    const typeSel = $("#batchType");
    for (const [id, t] of Object.entries(E.TYPES)) { const o = document.createElement("option"); o.value = id; o.textContent = t.label; typeSel.appendChild(o); }
    $("#batchBtn").addEventListener("click", () => {
      if (!csvState.rows.length) typeSel.value = doc.type;
      if (batchMode === "csv") parseCsvInput(); else updateBatchSummary();
      $("#batchDlg").showModal();
    });
    $$("[data-batch-mode]").forEach((b) => b.addEventListener("click", () => setBatchMode(b.dataset.batchMode)));
    $("#batchText").addEventListener("input", updateBatchSummary);
    $("#batchNames").addEventListener("change", updateBatchSummary);
    $("#batchCsv").addEventListener("input", parseCsvInput);
    typeSel.addEventListener("change", parseCsvInput);
    $("#batchFile").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (!f) return;
      const text = await f.text();
      $("#batchText").value = text;
      if (/\.csv$/i.test(f.name)) $("#batchNames").checked = /[,;\t]/.test(text.split(/\r?\n/)[0] || "");
      updateBatchSummary();
    });
    $("#batchCsvFile").addEventListener("change", async (e) => {
      const f = e.target.files[0];
      e.target.value = "";
      if (!f) return;
      $("#batchCsv").value = await f.text();
      parseCsvInput();
    });
    $("#batchTemplate").addEventListener("click", () => {
      const type = typeSel.value;
      downloadBlob(new Blob([B.templateCsv(type, E)], { type: "text/csv;charset=utf-8" }), "plantilla-" + type + ".csv");
    });
    $$("[data-batch-fmt]").forEach((b) => b.addEventListener("click", () => {
      batchFmt = b.dataset.batchFmt;
      $$("[data-batch-fmt]").forEach((x) => x.setAttribute("aria-pressed", x === b));
      $("#batchSize").closest(".mini-field").hidden = batchFmt !== "png";
    }));
    $("#batchRun").addEventListener("click", runBatch);
    $("#batchDlg").addEventListener("close", () => { batchCancel = true; });
  }

  // =====================================================================
  // TEMA, AYUDA, TECLADO, VARIOS
  // =====================================================================
  function isDark() {
    const t = document.documentElement.dataset.theme;
    return t ? t === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  }
  function syncThemeIcon() {
    const btn = $("#themeBtn");
    btn.innerHTML = I.svg(isDark() ? "sun" : "moon") + '<span class="menu-label">' + (isDark() ? "Tema claro" : "Tema oscuro") + "</span>";
    btn.setAttribute("aria-label", isDark() ? "Cambiar a tema claro" : "Cambiar a tema oscuro");
  }
  function wireTheme() {
    syncThemeIcon();
    $("#themeBtn").addEventListener("click", () => {
      const next = isDark() ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(K.theme, next); } catch (_) {}
      syncThemeIcon();
    });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncThemeIcon);
  }

  // Menú «Más opciones» de la barra (solo visible en pantallas estrechas).
  function wireMoreMenu() {
    const btn = $("#moreBtn"), menu = $("#barMore");
    const setOpen = (open) => {
      menu.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", (e) => { e.stopPropagation(); setOpen(!menu.classList.contains("open")); });
    // Al pulsar una acción el menú se cierra; el selector de idioma tiene su propio menú desplegable y no lo cierra.
    menu.addEventListener("click", (e) => { if (e.target.closest("button") && !e.target.closest(".lang-wrap")) setOpen(false); });
    document.addEventListener("click", (e) => { if (!e.target.closest("#barMore")) setOpen(false); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("open")) { setOpen(false); btn.focus(); }
    });
  }

  function wireDialogs() {
    $$("dialog").forEach((dlg) => {
      dlg.addEventListener("click", (e) => {
        if (e.target.closest("[data-close]")) dlg.close();
        if (e.target === dlg) {
          const r = dlg.getBoundingClientRect();
          const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
          if (!inside) dlg.close();
        }
      });
    });
    $("#helpBtn").addEventListener("click", () => $("#helpDlg").showModal());
  }

  function wireKeyboard() {
    document.addEventListener("keydown", (e) => {
      const typing = e.target.closest("input, textarea, select, [contenteditable]") && e.target.type !== "range" && e.target.type !== "checkbox" && e.target.type !== "color";
      const mod = e.ctrlKey || e.metaKey;
      if (document.querySelector("dialog[open]") && mod) return;
      if (mod && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === "s") { e.preventDefault(); openSave(); return; }
        if (k === "d") { e.preventDefault(); download(); return; }
        if (!typing && k === "z" && !e.shiftKey) { e.preventDefault(); undo(); return; }
        if (!typing && (k === "y" || (k === "z" && e.shiftKey))) { e.preventDefault(); redo(); return; }
      }
      if (!typing && !mod && e.key === "?") { e.preventDefault(); $("#helpDlg").showModal(); }
    });
    $("#undoBtn").addEventListener("click", undo);
    $("#redoBtn").addEventListener("click", redo);
  }

  function wireMiniPreview() {
    const mini = $("#miniPreview");
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      mini.hidden = entry.isIntersecting || !lastOut || window.innerWidth > 820;
    }, { threshold: 0.15 });
    io.observe($("#mat"));
    mini.addEventListener("click", () => $("#mat").scrollIntoView({ behavior: "smooth", block: "center" }));
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator) || !/^https?:$/.test(location.protocol)) return;
    if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return;
    window.addEventListener("load", () => {
      const firstTime = !navigator.serviceWorker.controller;
      navigator.serviceWorker.register("./sw.js").then((reg) => {
        if (!firstTime) return;
        // Primera visita: avisar cuando la app ya quedó guardada para usarse sin conexión.
        const worker = reg.installing || reg.waiting;
        const done = () => toast("Listo: QR Studio ya funciona sin conexión.");
        if (worker) worker.addEventListener("statechange", () => { if (worker.state === "activated") done(); });
      }).catch(() => {});
    });
  }

  // =====================================================================
  // ARRANQUE
  // =====================================================================
  // Abierto con doble clic (file://) Chrome bloquea la fuente del CSS: se usa la copia incrustada.
  function loadUiFontOffline() {
    if (location.protocol !== "file:" || !window.FontFace) return;
    const face = new FontFace("Bricolage Grotesque", "url(data:font/woff2;base64," + window.QRS.FONT_WOFF2 + ")", { weight: "200 800" });
    face.load().then((f) => document.fonts.add(f)).catch(() => {});
  }

  function boot() {
    loadUiFontOffline();
    hydrateIcons(document);
    renderTypeGrid();
    renderForm();
    buildColorInputs();
    buildGradientEditors();
    buildFrameTiles();
    buildFontGrid();
    buildPalettes();
    buildIconGrid();
    wireBindings();
    wireLogo();
    wireExport();
    wireLibrary();
    wireBatch();
    wireTheme();
    wireDialogs();
    wireMoreMenu();
    wireKeyboard();
    wireMiniPreview();
    const form = $("#contentForm");
    form.addEventListener("input", onFieldInput);
    form.addEventListener("focusout", (e) => {
      if (e.target.dataset && e.target.dataset.key) { touched.add(e.target.dataset.key); showFieldErrors(lastBuilt ? lastBuilt.errors : {}); }
    });
    form.addEventListener("submit", (e) => e.preventDefault());
    syncUI();
    renderNow();
    // Al cambiar de idioma se vuelven a componer los textos que llevan valores (avisos, resumen).
    // i18n avisa también al arrancar en otro idioma, ya con el idioma cargado (aquí todavía no lo está).
    window.addEventListener("qrstudio:idioma", () => { localizeFrameText(); syncUI(); renderNow(); });
    R.ensureFont().then(() => { buildPresets(); buildShapeTiles(); });
    registerServiceWorker();
  }

  // API interna para js/extras.js
  window.QRS.app = {
    get doc() { return doc; },
    get lastOut() { return lastOut; },
    get lastBuilt() { return lastBuilt; },
    get prefs() { return prefs; },
    DEFAULT_DOC, hooks, commitMany, toast, requireCode, confirmReadable, epsText, epsFont, epsBase, downloadBlob, fileBase, hydrateIcons, mergeDeep, clone, store,
    // Sustituye el documento entero (abrir un enlace, editar un código leído). Ctrl+Z lo revierte.
    replaceDoc(next, key) {
      checkpoint(key || "replace");
      doc = cleanDoc(next);
      currentLibId = null;
      docReplaced();
    }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
