// QR Studio — lectura de códigos: reconoce el tipo de un texto leído y extrae sus campos,
// para poder editar en el estudio un código que ya existe.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.parse = api; }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const dec = (s) => { try { return decodeURIComponent(String(s).replace(/\+/g, "%20")); } catch (_) { return s; } };
  const unescapeText = (s) => String(s).replace(/\\n/gi, "\n").replace(/\\([\\;,:"])/g, "$1");

  // Separa "CLAVE:valor;CLAVE:valor" respetando los \; escapados (formato Wi-Fi).
  function wifiPairs(body) {
    const out = {};
    let key = "", val = "", inVal = false;
    for (let i = 0; i < body.length; i++) {
      const ch = body[i];
      if (ch === "\\" && i + 1 < body.length) { (inVal ? (val += body[++i]) : (key += body[++i])); continue; }
      if (!inVal && ch === ":") { inVal = true; continue; }
      if (ch === ";") { if (key) out[key.toUpperCase()] = val; key = ""; val = ""; inVal = false; continue; }
      if (inVal) val += ch; else key += ch;
    }
    if (key) out[key.toUpperCase()] = val;
    return out;
  }

  // Líneas "NOMBRE;PARAM=x:valor" de vCard o VEVENT.
  function propLines(text) {
    const props = [];
    for (const raw of String(text).replace(/\r\n[ \t]/g, "").split(/\r?\n/)) {
      const i = raw.indexOf(":");
      if (i < 0) continue;
      const head = raw.slice(0, i).split(";");
      props.push({ name: head[0].toUpperCase(), params: head.slice(1).join(";").toUpperCase(), value: raw.slice(i + 1) });
    }
    return props;
  }
  const splitEscaped = (s, sep) => String(s).split(new RegExp("(?<!\\\\)" + sep)).map(unescapeText);

  function icalToLocal(v) {
    const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/.exec(v || "");
    if (!m) return "";
    return m[1] + "-" + m[2] + "-" + m[3] + "T" + (m[4] || "00") + ":" + (m[5] || "00");
  }

  const SOCIAL_HOSTS = [
    ["instagram", /^(?:www\.)?instagram\.com\/([^/?#]+)/i],
    ["facebook", /^(?:www\.|m\.)?facebook\.com\/([^/?#]+)/i],
    ["x", /^(?:www\.)?(?:x|twitter)\.com\/([^/?#]+)/i],
    ["tiktok", /^(?:www\.)?tiktok\.com\/@([^/?#]+)/i],
    ["youtube", /^(?:www\.)?youtube\.com\/@([^/?#]+)/i],
    ["linkedin", /^(?:www\.)?linkedin\.com\/in\/([^/?#]+)/i],
    ["telegram", /^t\.me\/([^/?#]+)/i],
    ["github", /^(?:www\.)?github\.com\/([^/?#]+)\/?$/i],
    ["threads", /^(?:www\.)?threads\.net\/@([^/?#]+)/i]
  ];

  function parseQrText(text) {
    const s = String(text || "");
    const t = s.trim();

    if (/^WIFI:/i.test(t)) {
      const p = wifiPairs(t.slice(5));
      const kind = (p.T || "").toUpperCase();
      const enc = kind === "WEP" ? "WEP" : kind === "NOPASS" || (!kind && !p.P) ? "nopass" : "WPA";
      const fields = { ssid: p.S || "", enc };
      if (enc !== "nopass") fields.password = p.P || "";
      if (/^true$/i.test(p.H || "")) fields.hidden = true;
      return { type: "wifi", fields };
    }

    if (/^BEGIN:VCARD/i.test(t)) {
      const f = {};
      for (const p of propLines(t)) {
        if (p.name === "N") { const [last, first] = splitEscaped(p.value, ";"); f.lastName = last || ""; f.firstName = first || ""; }
        else if (p.name === "FN" && !f.firstName && !f.lastName) f.firstName = unescapeText(p.value);
        else if (p.name === "ORG") f.org = unescapeText(p.value.split(/(?<!\\);/)[0]);
        else if (p.name === "TITLE") f.title = unescapeText(p.value);
        else if (p.name === "TEL") { if (/WORK/.test(p.params) && !/CELL/.test(p.params)) f.workPhone = p.value; else if (!f.mobile) f.mobile = p.value; else f.workPhone = f.workPhone || p.value; }
        else if (p.name === "EMAIL") f.email = p.value;
        else if (p.name === "URL") f.website = p.value;
        else if (p.name === "ADR") { const a = splitEscaped(p.value, ";"); f.street = a[2] || ""; f.city = a[3] || ""; f.zip = a[5] || ""; f.country = a[6] || ""; }
        else if (p.name === "NOTE") f.note = unescapeText(p.value);
      }
      return { type: "vcard", fields: f };
    }

    if (/^BEGIN:(VEVENT|VCALENDAR)/i.test(t)) {
      const f = { title: "", start: "", end: "", location: "", allDay: false };
      for (const p of propLines(t)) {
        if (p.name === "SUMMARY") f.title = unescapeText(p.value);
        else if (p.name === "DTSTART") { f.start = icalToLocal(p.value); f.allDay = /VALUE=DATE/.test(p.params); }
        else if (p.name === "DTEND") f.end = icalToLocal(p.value);
        else if (p.name === "LOCATION") f.location = unescapeText(p.value);
        else if (p.name === "DESCRIPTION") f.description = unescapeText(p.value);
      }
      if (!f.location) delete f.location;
      return { type: "event", fields: f };
    }

    let m;
    if ((m = /^mailto:([^?]*)(?:\?(.*))?$/i.exec(t))) {
      const q = new URLSearchParams((m[2] || "").replace(/\+/g, "%2B"));
      const f = { to: dec(m[1]) };
      if (q.get("subject")) f.subject = q.get("subject");
      if (q.get("body")) f.body = q.get("body");
      return { type: "email", fields: f };
    }
    if ((m = /^SMSTO:([^:]*):?([\s\S]*)$/i.exec(t)) || (m = /^sms:([^?]*)(?:\?body=([\s\S]*))?$/i.exec(t))) {
      return { type: "sms", fields: { phone: m[1], message: dec(m[2] || "") } };
    }
    if ((m = /^tel:(.+)$/i.exec(t))) return { type: "tel", fields: { phone: m[1] } };
    if ((m = /^geo:(-?[\d.]+),(-?[\d.]+)/i.exec(t))) return { type: "location", fields: { lat: m[1], lng: m[2], mode: "geo" } };
    if ((m = /^(bitcoin|litecoin|ethereum):([a-z0-9]+)(?:@\d+)?(?:\?(.*))?$/i.exec(t))) {
      const coin = m[1].toLowerCase();
      const f = { coin, address: m[2] };
      const q = new URLSearchParams((m[3] || "").replace(/\+/g, "%2B"));
      if (coin !== "ethereum") { if (q.get("amount")) f.amount = q.get("amount"); if (q.get("label")) f.label = q.get("label"); }
      return { type: "crypto", fields: f };
    }

    if (/^https?:\/\//i.test(t) && !/\s/.test(t)) {
      let u;
      try { u = new URL(t); } catch (_) { u = null; }
      if (u) {
        const host = u.hostname.replace(/^www\./, "");
        if (host === "wa.me" || host === "api.whatsapp.com") {
          const phone = host === "wa.me" ? u.pathname.replace(/\D/g, "") : (u.searchParams.get("phone") || "").replace(/\D/g, "");
          const f = { phone };
          if (u.searchParams.get("text")) f.message = u.searchParams.get("text");
          return { type: "whatsapp", fields: f };
        }
        if (/(^|\.)google\.[a-z.]+$/.test(host) && u.pathname.startsWith("/maps")) {
          const ll = /(-?\d{1,2}(?:\.\d+)?),\s*(-?\d{1,3}(?:\.\d+)?)/.exec(u.searchParams.get("query") || u.searchParams.get("q") || u.pathname);
          if (ll) return { type: "location", fields: { lat: ll[1], lng: ll[2], mode: "maps" } };
        }
        const rest = host + u.pathname;
        for (const [network, re] of SOCIAL_HOSTS) {
          const sm = re.exec(rest.replace(/\/$/, ""));
          if (sm && !u.search) return { type: "social", fields: { network, handle: dec(sm[1]) } };
        }
      }
      return { type: "url", fields: { url: t } };
    }

    return { type: "text", fields: { text: s } };
  }

  return { parseQrText };
});
