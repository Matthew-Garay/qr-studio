// Pruebas de codificación de contenido: node --test tests/
const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../js/core/encode.js");

test("url: añade https:// cuando falta el esquema", () => {
  const r = E.build("url", { url: "ejemplo.com/menu" });
  assert.equal(r.valid, true);
  assert.equal(r.data, "https://ejemplo.com/menu");
});

test("url: rechaza texto que no es una dirección", () => {
  const r = E.build("url", { url: "hola mundo" });
  assert.equal(r.valid, false);
  assert.ok(r.errors.url);
});

test("url: vacía no es válida", () => {
  assert.equal(E.build("url", { url: "  " }).valid, false);
});

test("texto: conserva el texto tal cual", () => {
  const r = E.build("text", { text: "Hola\nmundo" });
  assert.equal(r.data, "Hola\nmundo");
});

test("wifi: escapa ; , : \\ y comillas en SSID y contraseña", () => {
  const r = E.build("wifi", { ssid: 'Casa;2,"x"', password: "a:b\\c", enc: "WPA" });
  assert.equal(r.valid, true);
  assert.equal(r.data, 'WIFI:T:WPA;S:Casa\\;2\\,\\"x\\";P:a\\:b\\\\c;;');
});

test("wifi: red abierta sin contraseña y oculta", () => {
  const r = E.build("wifi", { ssid: "Libre", password: "ignorada", enc: "nopass", hidden: true });
  assert.equal(r.data, "WIFI:T:nopass;S:Libre;H:true;;");
});

test("wifi: exige contraseña si la red está protegida", () => {
  const r = E.build("wifi", { ssid: "Casa", password: "", enc: "WPA" });
  assert.equal(r.valid, false);
  assert.ok(r.errors.password);
});

test("vcard: arma N, FN, teléfonos, email y escapa comas", () => {
  const r = E.build("vcard", {
    firstName: "Ana", lastName: "López", org: "Taller, S.A.", mobile: "+52 55 1234 5678",
    email: "ana@taller.mx", website: "taller.mx", city: "CDMX", note: "Línea 1\nLínea 2"
  });
  assert.equal(r.valid, true);
  const lines = r.data.split("\n");
  assert.equal(lines[0], "BEGIN:VCARD");
  assert.ok(lines.includes("N:López;Ana;;;"));
  assert.ok(lines.includes("FN:Ana López"));
  assert.ok(lines.includes("ORG:Taller\\, S.A."));
  assert.ok(lines.includes("TEL;TYPE=CELL:+525512345678"));
  assert.ok(lines.includes("EMAIL:ana@taller.mx"));
  assert.ok(lines.includes("URL:https://taller.mx"));
  assert.ok(lines.includes("ADR:;;;CDMX;;;"));
  assert.ok(lines.includes("NOTE:Línea 1\\nLínea 2"));
  assert.equal(lines[lines.length - 1], "END:VCARD");
});

test("vcard: necesita al menos un nombre o empresa", () => {
  assert.equal(E.build("vcard", { email: "a@b.co" }).valid, false);
});

test("email: codifica asunto y cuerpo con %20, no con +", () => {
  const r = E.build("email", { to: "hola@ejemplo.com", subject: "Cita mañana", body: "Hola & adiós" });
  assert.equal(r.data, "mailto:hola@ejemplo.com?subject=Cita%20ma%C3%B1ana&body=Hola%20%26%20adi%C3%B3s");
});

test("email: rechaza direcciones mal escritas", () => {
  assert.equal(E.build("email", { to: "hola@" }).valid, false);
});

test("sms y teléfono: limpian espacios y guiones", () => {
  assert.equal(E.build("sms", { phone: "+52 (55) 1234-5678", message: "Hola" }).data, "SMSTO:+525512345678:Hola");
  assert.equal(E.build("tel", { phone: "55 1234 5678" }).data, "tel:5512345678");
});

test("whatsapp: usa solo dígitos y codifica el mensaje", () => {
  const r = E.build("whatsapp", { phone: "+52 1 55 1234 5678", message: "¿Hay mesa?" });
  assert.equal(r.data, "https://wa.me/5215512345678?text=%C2%BFHay%20mesa%3F");
});

test("whatsapp: número demasiado corto no es válido", () => {
  assert.equal(E.build("whatsapp", { phone: "123" }).valid, false);
});

test("ubicación: siempre enlace universal de Google Maps", () => {
  assert.equal(E.build("location", { lat: "19.4326", lng: "-99.1332", mode: "geo" }).data,
    "https://www.google.com/maps/search/?api=1&query=19.4326,-99.1332");
  assert.ok(!E.TYPES.location.fields.some((f) => f.key === "mode"));
});

test("ubicación: rechaza coordenadas fuera de rango", () => {
  const r = E.build("location", { lat: "95", lng: "10" });
  assert.equal(r.valid, false);
  assert.ok(r.errors.lat);
});

test("parseMapsLink: extrae coordenadas de enlaces comunes", () => {
  assert.deepEqual(E.parseMapsLink("https://www.google.com/maps/place/Z%C3%B3calo/@19.4326077,-99.133208,17z"),
    { lat: "19.4326077", lng: "-99.133208" });
  assert.deepEqual(E.parseMapsLink("https://maps.google.com/?q=40.4168,-3.7038"), { lat: "40.4168", lng: "-3.7038" });
  assert.deepEqual(E.parseMapsLink("19.4, -99.1"), { lat: "19.4", lng: "-99.1" });
  assert.equal(E.parseMapsLink("sin coordenadas"), null);
});

test("evento: genera VEVENT con fechas locales y escapa el texto", () => {
  const r = E.build("event", {
    title: "Boda; Ana y Luis", location: "Jardín", start: "2026-12-05T18:30", end: "2026-12-06T01:00", description: "Llega temprano"
  });
  assert.equal(r.valid, true);
  assert.equal(r.data, [
    "BEGIN:VEVENT", "SUMMARY:Boda\\; Ana y Luis", "DTSTART:20261205T183000", "DTEND:20261206T010000",
    "LOCATION:Jardín", "DESCRIPTION:Llega temprano", "END:VEVENT"
  ].join("\n"));
});

test("evento: de todo el día usa VALUE=DATE y termina al día siguiente", () => {
  const r = E.build("event", { title: "Feria", start: "2026-03-01T00:00", allDay: true });
  assert.ok(r.data.includes("DTSTART;VALUE=DATE:20260301"));
  assert.ok(r.data.includes("DTEND;VALUE=DATE:20260302"));
});

test("evento: el fin no puede ser antes del inicio", () => {
  const r = E.build("event", { title: "X", start: "2026-03-01T10:00", end: "2026-03-01T09:00" });
  assert.equal(r.valid, false);
  assert.ok(r.errors.end);
});

test("redes: arma la URL del perfil y quita la @", () => {
  assert.equal(E.build("social", { network: "instagram", handle: "@taller.mx" }).data, "https://instagram.com/taller.mx");
  assert.equal(E.build("social", { network: "tiktok", handle: "taller" }).data, "https://www.tiktok.com/@taller");
  assert.equal(E.build("social", { network: "linkedin", handle: "https://linkedin.com/in/ana" }).data, "https://linkedin.com/in/ana");
});

test("cripto: BIP21 para bitcoin con cantidad y etiqueta", () => {
  const r = E.build("crypto", { coin: "bitcoin", address: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", amount: "0.005", label: "Café Luna" });
  assert.equal(r.data, "bitcoin:bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh?amount=0.005&label=Caf%C3%A9%20Luna");
});

test("cripto: ethereum solo lleva la dirección", () => {
  const r = E.build("crypto", { coin: "ethereum", address: "0x52908400098527886E0F7030069857D2E4169EE7", amount: "1" });
  assert.equal(r.data, "ethereum:0x52908400098527886E0F7030069857D2E4169EE7");
});

test("cripto: cantidad negativa no es válida", () => {
  assert.equal(E.build("crypto", { coin: "bitcoin", address: "bc1qabc", amount: "-1" }).valid, false);
});

test("cada tipo declara etiqueta, icono y campos", () => {
  for (const [id, t] of Object.entries(E.TYPES)) {
    assert.ok(t.label, id);
    assert.ok(t.icon, id);
    assert.ok(Array.isArray(t.fields) && t.fields.length, id);
  }
});

test("tipo desconocido no revienta", () => {
  assert.equal(E.build("nada", {}).valid, false);
});

test("toQrBytes: convierte a UTF-8 byte a byte para que el QR no pierda acentos ni emojis", () => {
  const s = E.toQrBytes("año 🙂");
  assert.deepEqual(Array.from(s, (c) => c.charCodeAt(0)), [0x61, 0xc3, 0xb1, 0x6f, 0x20, 0xf0, 0x9f, 0x99, 0x82]);
  assert.equal(E.toQrBytes("https://a.com"), "https://a.com");
});

test("redes: un enlace pegado sin https:// no se toma como usuario", () => {
  assert.equal(E.build("social", { network: "instagram", handle: "instagram.com/mi_tienda" }).data, "https://instagram.com/mi_tienda");
  assert.equal(E.build("social", { network: "x", handle: "www.x.com/mi_tienda" }).data, "https://www.x.com/mi_tienda");
});

test("url: añade parámetros UTM opcionales y los codifica", () => {
  const r = E.build("url", { url: "tunegocio.com/menu", utmSource: "flyer mesa", utmMedium: "impreso", utmCampaign: "" });
  assert.equal(r.valid, true);
  const u = new URL(r.data);
  assert.equal(u.hostname, "tunegocio.com");
  assert.equal(u.searchParams.get("utm_source"), "flyer mesa");
  assert.equal(u.searchParams.get("utm_medium"), "impreso");
  assert.equal(u.searchParams.has("utm_campaign"), false);
});

test("url: sin parámetros UTM el enlace queda igual", () => {
  assert.equal(E.build("url", { url: "tunegocio.com/menu", utmSource: "  " }).data, "https://tunegocio.com/menu");
});

test("evento: sin hora de fin añade DTEND una hora después", () => {
  const r = E.build("event", { title: "Cena", start: "2026-12-05T23:30" });
  assert.match(r.data, /DTSTART:20261205T233000\nDTEND:20261206T003000/);
});

test("evento de todo el día no cambia", () => {
  assert.match(E.build("event", { title: "X", start: "2026-12-05", allDay: true }).data, /DTEND;VALUE=DATE:20261206/);
});

test("cripto: la ayuda menciona la billetera instalada", () => {
  assert.match(E.TYPES.crypto.fields.find((f) => f.key === "address").help, /billetera .*instalada/);
});
