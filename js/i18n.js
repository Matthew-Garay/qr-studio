// QR Studio — idioma de la interfaz: dieciséis idiomas (los del instalador de Office: inglés, español,
// francés y alemán, más los más hablados). El árabe y el urdu se muestran de derecha a izquierda.
// Las claves de los diccionarios son el texto en español: si una clave no tiene
// traducción en el idioma activo, se muestra en español. Diccionarios en js/i18n/*.js.
// Ver docs/adr/0005-interfaz-multilingue.md.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.i18n = api; }
})(typeof self !== "undefined" ? self : this, function (root) {
  "use strict";

  // Orden del menú. El nombre se muestra en su propio idioma, como en cualquier selector de idioma.
  const LANGS = [
    { code: "en", label: "EN", name: "English", flag: "us", locale: "en-US" },
    { code: "es", label: "ES", name: "Español", flag: "mx", locale: "es-MX" },
    { code: "fr", label: "FR", name: "Français", flag: "fr", locale: "fr-FR" },
    { code: "de", label: "DE", name: "Deutsch", flag: "de", locale: "de-DE" },
    { code: "pt", label: "PT", name: "Português (Brasil)", flag: "br", locale: "pt-BR" },
    { code: "zh", label: "ZH", name: "中文 (简体)", flag: "cn", locale: "zh-CN" },
    { code: "hi", label: "HI", name: "हिन्दी", flag: "in", locale: "hi-IN" },
    { code: "ar", label: "AR", name: "العربية", flag: "sa", locale: "ar-SA" },
    { code: "ru", label: "RU", name: "Русский", flag: "ru", locale: "ru-RU" },
    { code: "ja", label: "JA", name: "日本語", flag: "jp", locale: "ja-JP" },
    { code: "zh-TW", label: "ZH", name: "中文 (繁體)", flag: "tw", locale: "zh-TW" },
    { code: "ko", label: "KO", name: "한국어", flag: "kr", locale: "ko-KR" },
    { code: "it", label: "IT", name: "Italiano", flag: "it", locale: "it-IT" },
    { code: "id", label: "ID", name: "Bahasa Indonesia", flag: "id", locale: "id-ID" },
    { code: "bn", label: "BN", name: "বাংলা", flag: "bd", locale: "bn-BD" },
    { code: "ur", label: "UR", name: "اردو", flag: "pk", locale: "ur-PK" }
  ];
  const CODES = LANGS.map((l) => l.code);
  const DEFAULT_LANG = "en";
  // Idiomas que se escriben de derecha a izquierda.
  const RTL = { ar: true, ur: true };

  // ---------------------------------------------------------------- diccionarios
  // El español no tiene diccionario: la clave ya es el texto en español.
  function load(code) {
    if (typeof require === "function" && typeof module === "object" && module.exports) return require("./i18n/" + code + ".js");
    return (root.QRS && root.QRS.i18nDict && root.QRS.i18nDict[code]) || {};
  }
  const DICT = { es: {} };
  for (const code of CODES) if (!DICT[code]) DICT[code] = load(code);

  // Conjunto de claves (textos en español) y mapa inverso (traducción -> clave),
  // para poder cambiar de idioma sin perder el texto que ya está en pantalla.
  const KEYS = new Set();
  const REV = {};
  for (const code of CODES) {
    for (const key of Object.keys(DICT[code])) {
      KEYS.add(key);
      const value = DICT[code][key];
      if (value !== key && !(value in REV)) REV[value] = key;
    }
  }

  // ---------------------------------------------------------------- estado
  const STORE_KEY = "qrstudio.idioma";
  let lang = DEFAULT_LANG;

  // Código del navegador -> idioma de la app. Primero coincidencia exacta, luego por idioma base
  // (de-AT -> de). El chino tradicional (TW, HK, Hant) abre en zh-TW.
  function matchTag(tag) {
    const t = String(tag || "").toLowerCase();
    if (!t) return null;
    if (/^zh-(tw|hk|mo|hant)/.test(t)) return "zh-TW";
    const exact = CODES.find((c) => c.toLowerCase() === t);
    if (exact) return exact;
    const base = t.split("-")[0];
    return CODES.indexOf(base) !== -1 ? base : null;
  }

  function detect() {
    try {
      const saved = root.localStorage && root.localStorage.getItem(STORE_KEY);
      if (CODES.indexOf(saved) !== -1) return saved;
    } catch (_) { /* sin almacenamiento */ }
    const navs = (root.navigator && (root.navigator.languages || [root.navigator.language])) || [];
    for (const n of navs) {
      const code = matchTag(n);
      if (code) return code;
    }
    return DEFAULT_LANG;
  }

  function fill(text, args) {
    return String(text).replace(/\{(\d+)\}/g, (m, i) => (args[i] !== undefined ? String(args[i]) : m));
  }

  function textIn(code, key) {
    if (code === "es") return key;
    const v = DICT[code][key];
    return v !== undefined ? v : key;
  }

  // Traduce un mensaje con valores: t("Estilo {0} aplicado", 2)
  function t(key, ...args) {
    return fill(textIn(lang, key), args);
  }

  function getLang() { return lang; }

  // Configuración regional para fechas y números (el español es el de México, como la bandera).
  function locale() {
    const l = LANGS.find((x) => x.code === lang);
    return l ? l.locale : "en-US";
  }

  function isRtl(code) { return RTL[code] === true; }

  // ---------------------------------------------------------------- DOM
  const ATTRS = ["placeholder", "title", "aria-label", "alt", "aria-valuetext"];
  const OBSERVE = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS };
  let observer = null;

  // Texto actual (en cualquier idioma) -> texto en el idioma activo, o undefined si no hay traducción.
  function mapFor(text) {
    const key = KEYS.has(text) ? text : REV[text];
    if (key === undefined) return undefined;
    return textIn(lang, key);
  }

  function translateText(node) {
    const raw = node.nodeValue;
    if (!raw) return;
    const key = raw.trim();
    if (!key) return;
    const target = mapFor(key);
    if (target === undefined || target === key) return;
    const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    node.nodeValue = lead + target + trail;
  }

  function translateAttrs(el) {
    for (const a of ATTRS) {
      if (!el.hasAttribute || !el.hasAttribute(a)) continue;
      const v = el.getAttribute(a).trim();
      const target = mapFor(v);
      if (target !== undefined && target !== v) el.setAttribute(a, target);
    }
  }

  function translateTree(start) {
    if (!start) return;
    if (start.nodeType === 3) return translateText(start);
    if (start.nodeType !== 1) return;
    translateAttrs(start);
    const walker = document.createTreeWalker(start, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 3) translateText(n); else translateAttrs(n);
    }
  }

  // Pausa el observador mientras escribimos, para no reaccionar a nuestros propios cambios.
  function paused(fn) {
    if (observer) observer.disconnect();
    try { fn(); } finally { if (observer) observer.observe(document.body, OBSERVE); }
  }

  function startObserver() {
    if (observer || !root.MutationObserver) return;
    observer = new MutationObserver((records) => {
      paused(() => {
        for (const r of records) {
          if (r.type === "childList") r.addedNodes.forEach((n) => translateTree(n));
          else if (r.type === "characterData") translateText(r.target);
          else if (r.type === "attributes") translateAttrs(r.target);
        }
      });
    });
    observer.observe(document.body, OBSERVE);
  }

  // Título y descripción de la página: se traducen aparte porque no están en el <body>.
  let headEs = null;
  function translateHead() {
    const meta = document.querySelector('meta[name="description"]');
    if (!headEs) headEs = { title: document.title, desc: meta ? meta.getAttribute("content") : null };
    document.title = textIn(lang, headEs.title);
    if (meta && headEs.desc) meta.setAttribute("content", textIn(lang, headEs.desc));
  }

  function apply() {
    paused(() => translateTree(document.body));
    translateHead();
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl(lang) ? "rtl" : "ltr";
    renderFlag();
    renderMenuState();
  }

  // ---------------------------------------------------------------- banderas
  // SVG incrustados (sin imágenes externas). Mismas proporciones que el instalador de Office.
  const FLAGS = {
    us: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#fff"/>' +
      '<g fill="#B22234"><rect y="0" width="24" height="1.23"/><rect y="2.46" width="24" height="1.23"/><rect y="4.92" width="24" height="1.23"/><rect y="7.38" width="24" height="1.23"/><rect y="9.85" width="24" height="1.23"/><rect y="12.31" width="24" height="1.23"/><rect y="14.77" width="24" height="1.23"/></g>' +
      '<rect width="10.8" height="8.6" fill="#3C3B6E"/></svg>',
    mx: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="8" height="16" fill="#006847"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#CE1126"/><circle cx="12" cy="8" r="1.9" fill="#8B5A2B"/></svg>',
    fr: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="8" height="16" fill="#002395"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#ED2939"/></svg>',
    de: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="5.34" fill="#000"/><rect y="5.33" width="24" height="5.34" fill="#DD0000"/><rect y="10.66" width="24" height="5.34" fill="#FFCE00"/></svg>',
    br: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#009C3B"/><polygon points="12,1.6 22.4,8 12,14.4 1.6,8" fill="#FFDF00"/><circle cx="12" cy="8" r="3.6" fill="#002776"/></svg>',
    cn: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#DE2910"/><polygon points="4.5,1.6 5.15,3.31 6.97,3.4 5.55,4.54 6.03,6.3 4.5,5.3 2.97,6.3 3.45,4.54 2.03,3.4 3.85,3.31" fill="#FFDE00"/></svg>',
    in: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="5.34" fill="#FF9933"/><rect y="5.33" width="24" height="5.34" fill="#fff"/><rect y="10.66" width="24" height="5.34" fill="#138808"/><circle cx="12" cy="8" r="1.6" fill="none" stroke="#000080" stroke-width="0.4"/></svg>',
    sa: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#006C35"/><rect x="6" y="10" width="12" height="1" fill="#fff"/></svg>',
    ru: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="5.34" fill="#fff"/><rect y="5.33" width="24" height="5.34" fill="#0039A6"/><rect y="10.66" width="24" height="5.34" fill="#D52B1E"/></svg>',
    jp: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#fff"/><circle cx="12" cy="8" r="4.8" fill="#BC002D"/></svg>',
    tw: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#FE0000"/><rect width="12" height="8.5" fill="#000095"/><circle cx="6" cy="4.25" r="2.2" fill="#fff"/></svg>',
    kr: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#fff"/><path d="M12 4.6a3.4 3.4 0 0 1 0 6.8a1.7 1.7 0 0 1 0-3.4a1.7 1.7 0 0 0 0-3.4z" fill="#CD2E3A"/><path d="M12 11.4a3.4 3.4 0 0 1 0-6.8a1.7 1.7 0 0 1 0 3.4a1.7 1.7 0 0 0 0 3.4z" fill="#0047A0"/><path d="M4 3h3M4 4.5h3M4 6h3M17 10h3M17 11.5h3M17 13h3" stroke="#000" stroke-width="0.7"/></svg>',
    it: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="8" height="16" fill="#009246"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#CE2B37"/></svg>',
    id: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="8" fill="#CE1126"/><rect y="8" width="24" height="8" fill="#fff"/></svg>',
    bd: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#006A4E"/><circle cx="11" cy="8" r="4.4" fill="#F42A41"/></svg>',
    pk: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#01411C"/><rect width="6" height="16" fill="#fff"/><circle cx="14" cy="8" r="3" fill="#fff"/><circle cx="15" cy="7.4" r="2.5" fill="#01411C"/></svg>'
  };

  // ---------------------------------------------------------------- menú de idiomas
  let btn = null, menu = null;

  function renderFlag() {
    if (!btn) return;
    const cur = LANGS.find((l) => l.code === lang);
    btn.innerHTML = FLAGS[cur.flag] + '<span class="lang-code">' + cur.label + "</span>";
    const label = t("Cambiar idioma") + ": " + cur.name;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  }

  function items() { return menu ? Array.prototype.slice.call(menu.querySelectorAll("[role=menuitemradio]")) : []; }

  function renderMenuState() {
    for (const item of items()) item.setAttribute("aria-checked", item.dataset.lang === lang ? "true" : "false");
  }

  function buildMenu() {
    menu.innerHTML = "";
    for (const l of LANGS) {
      const li = document.createElement("li");
      li.setAttribute("role", "none");
      const item = document.createElement("button");
      item.type = "button";
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("lang", l.code);
      item.dataset.lang = l.code;
      item.innerHTML = FLAGS[l.flag] + '<span class="lang-name">' + l.name + "</span>";
      item.addEventListener("click", () => choose(l.code));
      li.appendChild(item);
      menu.appendChild(li);
    }
  }

  function isOpen() { return !menu.hidden; }

  function openMenu(focusCurrent) {
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    if (focusCurrent) {
      const cur = items().find((i) => i.dataset.lang === lang);
      if (cur) cur.focus();
    }
  }

  function closeMenu(returnFocus) {
    if (!isOpen()) return;
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    if (returnFocus) btn.focus();
  }

  function choose(code) {
    closeMenu(true);
    setLang(code);
  }

  function moveFocus(delta) {
    const list = items();
    const i = list.indexOf(document.activeElement);
    const next = i === -1 ? 0 : (i + delta + list.length) % list.length;
    list[next].focus();
  }

  function onButtonKey(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); openMenu(true); }
  }

  function onMenuKey(e) {
    if (e.key === "ArrowDown") { e.preventDefault(); moveFocus(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); moveFocus(-1); }
    else if (e.key === "Home") { e.preventDefault(); items()[0].focus(); }
    else if (e.key === "End") { e.preventDefault(); items()[items().length - 1].focus(); }
    else if (e.key === "Escape") { e.preventDefault(); closeMenu(true); }
    else if (e.key === "Tab") { closeMenu(false); }
  }

  function setLang(next) {
    if (CODES.indexOf(next) === -1) return;
    lang = next;
    try { root.localStorage && root.localStorage.setItem(STORE_KEY, next); } catch (_) { /* sin almacenamiento */ }
    if (typeof document !== "undefined") apply();
    if (root.dispatchEvent && root.CustomEvent) root.dispatchEvent(new root.CustomEvent("qrstudio:idioma", { detail: next }));
  }

  function initMenu() {
    btn = document.getElementById("langBtn");
    menu = document.getElementById("langMenu");
    if (!btn || !menu) return;
    buildMenu();
    menu.hidden = true;
    btn.setAttribute("aria-haspopup", "menu");
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", () => (isOpen() ? closeMenu(true) : openMenu(false)));
    btn.addEventListener("keydown", onButtonKey);
    menu.addEventListener("keydown", onMenuKey);
    // Clic fuera del menú: se cierra sin robar el foco.
    document.addEventListener("click", (e) => {
      if (isOpen() && !menu.parentNode.contains(e.target)) closeMenu(false);
    });
  }

  function init() {
    lang = detect();
    initMenu();
    startObserver();
    apply();
    // Si la página arranca en otro idioma, los textos con valores (avisos, resumen) se armaron antes de
    // conocer el idioma. Se avisa después de que la app termine de arrancar para que los vuelva a componer.
    if (lang !== "es" && root.dispatchEvent && root.CustomEvent) {
      setTimeout(() => root.dispatchEvent(new root.CustomEvent("qrstudio:idioma", { detail: lang })), 0);
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }

  return { t, getLang, setLang, init, locale, isRtl, matchTag, LANGS, DICT, KEYS, REV, FLAGS };
});
