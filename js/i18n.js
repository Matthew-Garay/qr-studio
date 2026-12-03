// QR Studio — idioma de la interfaz: español, inglés, francés y alemán
// (los mismos idiomas que el instalador de Microsoft Office).
// Las claves de los diccionarios son el texto en español: si una clave no tiene
// traducción en el idioma activo, se muestra en español. Diccionarios en js/i18n/*.js.
// Ver docs/adr/0005-interfaz-multilingue.md.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.i18n = api; }
})(typeof self !== "undefined" ? self : this, function (root) {
  "use strict";

  // Orden de los idiomas = orden del botón (igual que en el instalador de Office).
  const LANGS = [
    { code: "en", label: "EN", name: "English", flag: "us" },
    { code: "es", label: "ES", name: "Español", flag: "mx" },
    { code: "fr", label: "FR", name: "Français", flag: "fr" },
    { code: "de", label: "DE", name: "Deutsch", flag: "de" }
  ];
  const CODES = LANGS.map((l) => l.code);
  const DEFAULT_LANG = "en";

  // ---------------------------------------------------------------- diccionarios
  // El español no tiene diccionario: la clave ya es el texto en español.
  function load(code) {
    if (typeof require === "function" && typeof module === "object" && module.exports) return require("./i18n/" + code + ".js");
    return (root.QRS && root.QRS.i18nDict && root.QRS.i18nDict[code]) || {};
  }
  const DICT = { es: {}, en: load("en"), fr: load("fr"), de: load("de") };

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

  function detect() {
    try {
      const saved = root.localStorage && root.localStorage.getItem(STORE_KEY);
      if (CODES.indexOf(saved) !== -1) return saved;
    } catch (_) { /* sin almacenamiento */ }
    const navs = (root.navigator && (root.navigator.languages || [root.navigator.language])) || [];
    for (const n of navs) {
      const code = String(n || "").slice(0, 2).toLowerCase();
      if (CODES.indexOf(code) !== -1) return code;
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
  const LOCALES = { en: "en-US", es: "es-MX", fr: "fr-FR", de: "de-DE" };
  function locale() { return LOCALES[lang] || "en-US"; }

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
    renderFlag();
  }

  // ---------------------------------------------------------------- banderas
  // SVG incrustados (sin imágenes externas). Mismas proporciones que el instalador de Office.
  const FLAGS = {
    us: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#fff"/>' +
      '<g fill="#B22234"><rect y="0" width="24" height="1.23"/><rect y="2.46" width="24" height="1.23"/><rect y="4.92" width="24" height="1.23"/><rect y="7.38" width="24" height="1.23"/><rect y="9.85" width="24" height="1.23"/><rect y="12.31" width="24" height="1.23"/><rect y="14.77" width="24" height="1.23"/></g>' +
      '<rect width="10.8" height="8.6" fill="#3C3B6E"/></svg>',
    mx: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="8" height="16" fill="#006847"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#CE1126"/><circle cx="12" cy="8" r="1.9" fill="#8B5A2B"/></svg>',
    fr: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="8" height="16" fill="#002395"/><rect x="8" width="8" height="16" fill="#fff"/><rect x="16" width="8" height="16" fill="#ED2939"/></svg>',
    de: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="5.34" fill="#000"/><rect y="5.33" width="24" height="5.34" fill="#DD0000"/><rect y="10.66" width="24" height="5.34" fill="#FFCE00"/></svg>'
  };

  function renderFlag() {
    const btn = document.getElementById("langBtn");
    if (!btn) return;
    const cur = LANGS.find((l) => l.code === lang);
    btn.innerHTML = FLAGS[cur.flag] + '<span class="lang-code">' + cur.label + "</span>";
    const label = t("Cambiar idioma") + ": " + cur.name;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  }

  function setLang(next) {
    if (CODES.indexOf(next) === -1) return;
    lang = next;
    try { root.localStorage && root.localStorage.setItem(STORE_KEY, next); } catch (_) { /* sin almacenamiento */ }
    if (typeof document !== "undefined") apply();
    if (root.dispatchEvent && root.CustomEvent) root.dispatchEvent(new root.CustomEvent("qrstudio:idioma", { detail: next }));
  }

  // Siguiente idioma en el orden del botón: EN → ES → FR → DE → EN.
  function toggle() {
    const i = CODES.indexOf(lang);
    setLang(CODES[(i + 1) % CODES.length]);
  }

  function init() {
    lang = detect();
    const btn = document.getElementById("langBtn");
    if (btn) btn.addEventListener("click", toggle);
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

  return { t, getLang, setLang, toggle, init, locale, LANGS, DICT, KEYS, REV, FLAGS };
});
