// QR Studio — codificación de contenido.
// Convierte los datos de cada formulario en el texto exacto que guarda el código QR.
// Funciona en el navegador (window.QRS.encode) y en Node (para las pruebas).
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.encode = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Traducción de las etiquetas (ver js/i18n.js). En Node se carga con require.
  const I18N = typeof module === "object" && module.exports
    ? require("../i18n.js")
    : (typeof self !== "undefined" && self.QRS && self.QRS.i18n) || null;
  const tr = (key, ...args) => (I18N ? I18N.t(key, ...args) : key.replace(/\{(\d+)\}/g, (m, i) => (args[i] !== undefined ? args[i] : m)));

  const str = (v) => (v == null ? "" : String(v));
  const trim = (v) => str(v).trim();
  const enc = encodeURIComponent;

  const escapeWifi = (s) => str(s).replace(/([\\;,:"])/g, "\\$1");
  const escapeText = (s) => str(s).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([;,])/g, "\\$1");
  const cleanPhone = (s) => trim(s).replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
  const digits = (s) => str(s).replace(/\D/g, "");
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function normalizeUrl(u) {
    u = trim(u);
    if (!u) return "";
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = "https://" + u;
    return u;
  }
  function isValidUrl(u) {
    if (!u || /\s/.test(u)) return false;
    try {
      const p = new URL(u);
      if (/^https?:$/.test(p.protocol)) return p.hostname.includes(".") || p.hostname === "localhost";
      return true;
    } catch (_) { return false; }
  }
  function hostOf(u) {
    try { return new URL(u).hostname.replace(/^www\./, ""); } catch (_) { return u; }
  }

  // "2026-12-05T18:30" -> "20261205T183000"
  function icalDateTime(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(trim(v));
    if (!m) return null;
    return { date: m[1] + m[2] + m[3], time: (m[4] || "00") + (m[5] || "00") + "00", ms: Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) };
  }
  function icalFromMs(ms) {
    return new Date(ms).toISOString().slice(0, 16).replace(/[-:]/g, "") + "00";
  }
  function nextDay(yyyymmdd) {
    const d = new Date(Date.UTC(+yyyymmdd.slice(0, 4), +yyyymmdd.slice(4, 6) - 1, +yyyymmdd.slice(6, 8) + 1));
    return d.toISOString().slice(0, 10).replace(/-/g, "");
  }

  function parseMapsLink(text) {
    const s = decodeURIComponentSafe(trim(text));
    const patterns = [
      /@(-?\d{1,2}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)/,
      /[?&](?:q|query|ll|destination)=(-?\d{1,2}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)/,
      /!3d(-?\d{1,2}(?:\.\d+)?)!4d(-?\d{1,3}(?:\.\d+)?)/,
      /^geo:(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/,
      /^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/
    ];
    for (const re of patterns) {
      const m = re.exec(s);
      if (m) return { lat: m[1], lng: m[2] };
    }
    return null;
  }
  function decodeURIComponentSafe(s) {
    try { return decodeURIComponent(s); } catch (_) { return s; }
  }

  const SOCIAL = {
    instagram: { label: "Instagram", url: (h) => "https://instagram.com/" + h },
    facebook: { label: "Facebook", url: (h) => "https://facebook.com/" + h },
    x: { label: "X (Twitter)", url: (h) => "https://x.com/" + h },
    tiktok: { label: "TikTok", url: (h) => "https://www.tiktok.com/@" + h },
    youtube: { label: "YouTube", url: (h) => "https://www.youtube.com/@" + h },
    linkedin: { label: "LinkedIn", url: (h) => "https://linkedin.com/in/" + h },
    telegram: { label: "Telegram", url: (h) => "https://t.me/" + h },
    github: { label: "GitHub", url: (h) => "https://github.com/" + h },
    threads: { label: "Threads", url: (h) => "https://www.threads.net/@" + h }
  };

  const COINS = { bitcoin: "Bitcoin", litecoin: "Litecoin", ethereum: "Ethereum" };

  // Cada tipo: etiqueta, icono, campos del formulario y build(f) -> { data, label } o { errors }.
  // Los campos con showIf solo se muestran cuando la condición se cumple.
  const TYPES = {
    url: {
      label: "Enlace", icon: "link", hint: "Abre una página web",
      fields: [
        { key: "url", label: "Dirección web", type: "url", placeholder: "tunegocio.com/menu", required: true, autocomplete: "url" },
        { key: "utmSource", label: "Origen (utm_source)", type: "text", half: true, placeholder: "flyer, tarjeta, mesa", help: "Opcional: para saber de dónde llega la visita en tu analítica." },
        { key: "utmMedium", label: "Medio (utm_medium)", type: "text", half: true, placeholder: "impreso, qr" },
        { key: "utmCampaign", label: "Campaña (utm_campaign)", type: "text", placeholder: "verano-2026" }
      ],
      build(f) {
        const u = normalizeUrl(f.url);
        if (!trim(f.url)) return { errors: { url: "Escribe la dirección que debe abrir el código." } };
        if (!isValidUrl(u)) return { errors: { url: "No parece una dirección web. Ejemplo: tunegocio.com/menu" } };
        const utm = [["utm_source", f.utmSource], ["utm_medium", f.utmMedium], ["utm_campaign", f.utmCampaign]]
          .map(([k, v]) => [k, trim(v)]).filter(([, v]) => v);
        if (!utm.length) return { data: u, label: hostOf(u) };
        const p = new URL(u);
        for (const [k, v] of utm) p.searchParams.set(k, v);
        return { data: p.toString(), label: hostOf(u) };
      }
    },
    text: {
      label: "Texto", icon: "text", hint: "Muestra un texto",
      fields: [{ key: "text", label: "Texto", type: "textarea", placeholder: "Lo que verá la persona al escanear", required: true }],
      build(f) {
        if (!trim(f.text)) return { errors: { text: "Escribe el texto que mostrará el código." } };
        const t = str(f.text);
        return { data: t, label: t.length > 28 ? t.slice(0, 28).trim() + "…" : t };
      }
    },
    wifi: {
      label: "Wi-Fi", icon: "wifi", hint: "Conecta a una red sin escribir la contraseña",
      fields: [
        { key: "ssid", label: "Nombre de la red", type: "text", placeholder: "Como aparece en el teléfono", required: true, autocomplete: "off" },
        { key: "enc", label: "Seguridad", type: "select", options: [["WPA", "WPA, WPA2 o WPA3"], ["WEP", "WEP (antigua)"], ["nopass", "Sin contraseña"]] },
        { key: "password", label: "Contraseña", type: "password", required: true, showIf: (f) => f.enc !== "nopass", autocomplete: "off" },
        { key: "hidden", label: "La red está oculta", type: "checkbox" }
      ],
      defaults: { enc: "WPA" },
      build(f) {
        const ssid = str(f.ssid);
        const type = f.enc || "WPA";
        const errors = {};
        if (!trim(ssid)) errors.ssid = "Escribe el nombre de la red.";
        if (type !== "nopass" && !str(f.password)) errors.password = "Escribe la contraseña o elige «Sin contraseña».";
        if (Object.keys(errors).length) return { errors };
        let s = "WIFI:T:" + type + ";S:" + escapeWifi(ssid) + ";";
        if (type !== "nopass") s += "P:" + escapeWifi(f.password) + ";";
        if (f.hidden) s += "H:true;";
        return { data: s + ";", label: "Red " + ssid };
      }
    },
    vcard: {
      label: "Contacto", icon: "contact", hint: "Guarda tus datos en la agenda",
      fields: [
        { key: "firstName", label: "Nombre", type: "text", half: true, autocomplete: "given-name" },
        { key: "lastName", label: "Apellidos", type: "text", half: true, autocomplete: "family-name" },
        { key: "org", label: "Empresa", type: "text", half: true, autocomplete: "organization" },
        { key: "title", label: "Puesto", type: "text", half: true, autocomplete: "organization-title" },
        { key: "mobile", label: "Celular", type: "tel", half: true, autocomplete: "tel" },
        { key: "workPhone", label: "Teléfono de oficina", type: "tel", half: true },
        { key: "email", label: "Correo", type: "email", autocomplete: "email" },
        { key: "website", label: "Sitio web", type: "url" },
        { key: "street", label: "Calle y número", type: "text", autocomplete: "street-address" },
        { key: "city", label: "Ciudad", type: "text", half: true, autocomplete: "address-level2" },
        { key: "zip", label: "Código postal", type: "text", half: true, autocomplete: "postal-code" },
        { key: "country", label: "País", type: "text", autocomplete: "country-name" },
        { key: "note", label: "Nota", type: "textarea" }
      ],
      build(f) {
        const first = trim(f.firstName), last = trim(f.lastName), org = trim(f.org);
        const errors = {};
        if (!first && !last && !org) errors.firstName = "Escribe al menos un nombre o una empresa.";
        if (trim(f.email) && !EMAIL_RE.test(trim(f.email))) errors.email = "Revisa el correo, por ejemplo ana@correo.com";
        if (Object.keys(errors).length) return { errors };
        const fn = [first, last].filter(Boolean).join(" ") || org;
        const L = ["BEGIN:VCARD", "VERSION:3.0", "N:" + escapeText(last) + ";" + escapeText(first) + ";;;", "FN:" + escapeText(fn)];
        if (org) L.push("ORG:" + escapeText(org));
        if (trim(f.title)) L.push("TITLE:" + escapeText(trim(f.title)));
        if (cleanPhone(f.mobile)) L.push("TEL;TYPE=CELL:" + cleanPhone(f.mobile));
        if (cleanPhone(f.workPhone)) L.push("TEL;TYPE=WORK:" + cleanPhone(f.workPhone));
        if (trim(f.email)) L.push("EMAIL:" + trim(f.email));
        if (trim(f.website)) L.push("URL:" + normalizeUrl(f.website));
        const adr = [trim(f.street), trim(f.city), trim(f.zip), trim(f.country)];
        if (adr.some(Boolean)) L.push("ADR:;;" + [adr[0], adr[1], "", adr[2], adr[3]].map(escapeText).join(";"));
        if (trim(f.note)) L.push("NOTE:" + escapeText(trim(f.note)));
        L.push("END:VCARD");
        return { data: L.join("\n"), label: fn };
      }
    },
    email: {
      label: "Correo", icon: "mail", hint: "Abre un correo ya escrito",
      fields: [
        { key: "to", label: "Para", type: "email", placeholder: "hola@tunegocio.com", required: true, autocomplete: "email" },
        { key: "subject", label: "Asunto", type: "text" },
        { key: "body", label: "Mensaje", type: "textarea" }
      ],
      build(f) {
        const to = trim(f.to);
        if (!EMAIL_RE.test(to)) return { errors: { to: to ? "Revisa el correo, por ejemplo hola@tunegocio.com" : "Escribe a quién va el correo." } };
        const q = [];
        if (trim(f.subject)) q.push("subject=" + enc(trim(f.subject)));
        if (trim(f.body)) q.push("body=" + enc(str(f.body).trim()));
        return { data: "mailto:" + to + (q.length ? "?" + q.join("&") : ""), label: to };
      }
    },
    sms: {
      label: "SMS", icon: "sms", hint: "Prepara un mensaje de texto",
      fields: [
        { key: "phone", label: "Número", type: "tel", placeholder: "+52 55 1234 5678", required: true },
        { key: "message", label: "Mensaje", type: "textarea" }
      ],
      build(f) {
        const p = cleanPhone(f.phone);
        if (digits(p).length < 3) return { errors: { phone: "Escribe el número que recibirá el mensaje." } };
        return { data: "SMSTO:" + p + ":" + str(f.message).trim(), label: tr("SMS a {0}", p) };
      }
    },
    tel: {
      label: "Llamada", icon: "phone", hint: "Marca un número",
      fields: [{ key: "phone", label: "Número", type: "tel", placeholder: "+52 55 1234 5678", required: true }],
      build(f) {
        const p = cleanPhone(f.phone);
        if (digits(p).length < 3) return { errors: { phone: "Escribe el número al que se llamará." } };
        return { data: "tel:" + p, label: tr("Llamar a {0}", p) };
      }
    },
    whatsapp: {
      label: "WhatsApp", icon: "chat", hint: "Abre un chat con mensaje inicial",
      fields: [
        { key: "phone", label: "Número con código de país", type: "tel", placeholder: "52 55 1234 5678", required: true, help: "Sin el 00 ni el +. México empieza con 52, España con 34." },
        { key: "message", label: "Mensaje inicial", type: "textarea" }
      ],
      build(f) {
        const d = digits(f.phone);
        if (d.length < 8) return { errors: { phone: "Escribe el número completo, con código de país." } };
        const m = str(f.message).trim();
        return { data: "https://wa.me/" + d + (m ? "?text=" + enc(m) : ""), label: "WhatsApp +" + d };
      }
    },
    location: {
      label: "Ubicación", icon: "pin", hint: "Abre un punto en el mapa",
      fields: [
        { key: "paste", label: "Pega un enlace de Google Maps", type: "text", placeholder: "Opcional: rellena las coordenadas solo", help: "También sirve escribir «19.4326, -99.1332»." },
        { key: "lat", label: "Latitud", type: "number", half: true, placeholder: "19.4326", required: true, step: "any" },
        { key: "lng", label: "Longitud", type: "number", half: true, placeholder: "-99.1332", required: true, step: "any" }
      ],
      // Siempre un enlace https: geo: no lo abre la cámara del iPhone.
      build(f) {
        const lat = parseFloat(f.lat), lng = parseFloat(f.lng);
        const errors = {};
        if (!isFinite(lat) || lat < -90 || lat > 90) errors.lat = "La latitud va de -90 a 90.";
        if (!isFinite(lng) || lng < -180 || lng > 180) errors.lng = "La longitud va de -180 a 180.";
        if (Object.keys(errors).length) return { errors };
        const ll = trim(f.lat) + "," + trim(f.lng);
        return { data: "https://www.google.com/maps/search/?api=1&query=" + ll, label: ll };
      }
    },
    event: {
      label: "Evento", icon: "calendar", hint: "Agrega una fecha al calendario",
      fields: [
        { key: "title", label: "Nombre del evento", type: "text", required: true },
        { key: "start", label: "Empieza", type: "datetime-local", half: true, required: true },
        { key: "end", label: "Termina", type: "datetime-local", half: true },
        { key: "allDay", label: "Dura todo el día", type: "checkbox" },
        { key: "location", label: "Lugar", type: "text" },
        { key: "description", label: "Descripción", type: "textarea" }
      ],
      build(f) {
        const errors = {};
        const title = trim(f.title);
        const s = icalDateTime(f.start);
        const e = trim(f.end) ? icalDateTime(f.end) : null;
        if (!title) errors.title = "Ponle nombre al evento.";
        if (!s) errors.start = "Elige cuándo empieza.";
        if (s && e && e.ms < s.ms) errors.end = "Termina antes de empezar. Revisa la fecha.";
        if (Object.keys(errors).length) return { errors };
        const L = ["BEGIN:VEVENT", "SUMMARY:" + escapeText(title)];
        if (f.allDay) {
          L.push("DTSTART;VALUE=DATE:" + s.date);
          L.push("DTEND;VALUE=DATE:" + nextDay(e ? e.date : s.date));
        } else {
          L.push("DTSTART:" + s.date + "T" + s.time);
          // Algunos lectores exigen DTEND: sin fin, dura una hora.
          L.push("DTEND:" + (e ? e.date + "T" + e.time : icalFromMs(s.ms + 3600000)));
        }
        if (trim(f.location)) L.push("LOCATION:" + escapeText(trim(f.location)));
        if (trim(f.description)) L.push("DESCRIPTION:" + escapeText(trim(f.description)));
        L.push("END:VEVENT");
        return { data: L.join("\n"), label: title };
      }
    },
    social: {
      label: "Redes", icon: "at", hint: "Lleva a tu perfil",
      fields: [
        { key: "network", label: "Red social", type: "select", options: Object.keys(SOCIAL).map((k) => [k, SOCIAL[k].label]) },
        { key: "handle", label: "Usuario o enlace del perfil", type: "text", placeholder: "@tunegocio", required: true, autocomplete: "off" }
      ],
      defaults: { network: "instagram" },
      build(f) {
        const h = trim(f.handle);
        if (!h) return { errors: { handle: "Escribe el usuario o pega el enlace del perfil." } };
        if (/^https?:\/\//i.test(h) || /^[\w-]+(\.[\w-]+)+\//.test(h)) {
          const u = normalizeUrl(h);
          return isValidUrl(u) ? { data: u, label: hostOf(u) } : { errors: { handle: "El enlace no es válido." } };
        }
        const user = h.replace(/^@+/, "").replace(/\s+/g, "");
        const net = SOCIAL[f.network] || SOCIAL.instagram;
        return { data: net.url(user), label: net.label + " @" + user };
      }
    },
    crypto: {
      label: "Cripto", icon: "coin", hint: "Recibe un pago a tu billetera",
      fields: [
        { key: "coin", label: "Moneda", type: "select", options: Object.keys(COINS).map((k) => [k, COINS[k]]) },
        { key: "address", label: "Dirección de la billetera", type: "text", required: true, autocomplete: "off", help: "Se abre en el teléfono solo si tiene una billetera de esa moneda instalada." },
        { key: "amount", label: "Cantidad (opcional)", type: "number", step: "any", half: true, showIf: (f) => f.coin !== "ethereum" },
        { key: "label", label: "Concepto (opcional)", type: "text", half: true, showIf: (f) => f.coin !== "ethereum" }
      ],
      defaults: { coin: "bitcoin" },
      build(f) {
        const coin = COINS[f.coin] ? f.coin : "bitcoin";
        const addr = trim(f.address);
        if (!/^[a-zA-Z0-9]{10,}$/.test(addr)) return { errors: { address: "Pega la dirección completa de la billetera." } };
        if (coin === "ethereum") return { data: "ethereum:" + addr, label: "Ethereum" };
        const q = [];
        if (trim(f.amount)) {
          const a = Number(f.amount);
          if (!isFinite(a) || a <= 0) return { errors: { amount: "La cantidad debe ser mayor que cero." } };
          q.push("amount=" + trim(f.amount));
        }
        if (trim(f.label)) q.push("label=" + enc(trim(f.label)));
        return { data: coin + ":" + addr + (q.length ? "?" + q.join("&") : ""), label: COINS[coin] };
      }
    }
  };

  function build(type, fields) {
    const t = TYPES[type];
    if (!t) return { valid: false, data: "", label: "", errors: { _: "Tipo de contenido desconocido." } };
    const f = Object.assign({}, t.defaults || {}, fields || {});
    const r = t.build(f) || {};
    const errors = r.errors || {};
    const valid = !Object.keys(errors).length && typeof r.data === "string" && r.data.length > 0;
    return { valid, data: valid ? r.data : "", label: r.label || t.label, errors };
  }

  // La librería del QR toma cada carácter como un byte (Latin-1). Para que acentos, ñ y emojis
  // lleguen bien al teléfono, se le pasa el texto ya convertido a UTF-8, un carácter por byte.
  function toQrBytes(text) {
    const bytes = new TextEncoder().encode(str(text));
    let out = "";
    for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    return out;
  }

  return { TYPES, SOCIAL, build, parseMapsLink, escapeWifi, escapeText, normalizeUrl, toQrBytes };
});
