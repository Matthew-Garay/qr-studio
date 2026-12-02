const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../js/core/parse.js");
const SH = require("../js/core/sheet.js");
const SC = require("../js/core/share.js");
const PAL = require("../js/core/palette.js");

// ---------- leer un QR: reconocer el tipo ----------
test("parse: enlace", () => {
  assert.deepEqual(P.parseQrText("https://tunegocio.com/menu"), { type: "url", fields: { url: "https://tunegocio.com/menu" } });
});
test("parse: Wi-Fi con caracteres escapados", () => {
  assert.deepEqual(P.parseQrText('WIFI:T:WPA;S:Casa\\;2;P:a\\:b;H:true;;'),
    { type: "wifi", fields: { ssid: "Casa;2", password: "a:b", enc: "WPA", hidden: true } });
});
test("parse: Wi-Fi abierta", () => {
  assert.equal(P.parseQrText("WIFI:S:Libre;T:nopass;;").fields.enc, "nopass");
});
test("parse: vCard", () => {
  const r = P.parseQrText("BEGIN:VCARD\nVERSION:3.0\nN:López;Ana;;;\nFN:Ana López\nORG:Taller\\, S.A.\nTEL;TYPE=CELL:+5255\nEMAIL:ana@t.mx\nURL:https://t.mx\nEND:VCARD");
  assert.equal(r.type, "vcard");
  assert.equal(r.fields.firstName, "Ana");
  assert.equal(r.fields.lastName, "López");
  assert.equal(r.fields.org, "Taller, S.A.");
  assert.equal(r.fields.mobile, "+5255");
  assert.equal(r.fields.email, "ana@t.mx");
});
test("parse: correo con asunto", () => {
  assert.deepEqual(P.parseQrText("mailto:hola@x.com?subject=Cita%20ma%C3%B1ana&body=Hola"),
    { type: "email", fields: { to: "hola@x.com", subject: "Cita mañana", body: "Hola" } });
});
test("parse: SMS, teléfono y WhatsApp", () => {
  assert.deepEqual(P.parseQrText("SMSTO:+5255:Hola"), { type: "sms", fields: { phone: "+5255", message: "Hola" } });
  assert.deepEqual(P.parseQrText("tel:+5255"), { type: "tel", fields: { phone: "+5255" } });
  assert.deepEqual(P.parseQrText("https://wa.me/5215512345678?text=%C2%BFHay%20mesa%3F"),
    { type: "whatsapp", fields: { phone: "5215512345678", message: "¿Hay mesa?" } });
});
test("parse: geo: se convierte en ubicación sin modo", () => {
  assert.deepEqual(P.parseQrText("geo:19.43,-99.13"), { type: "location", fields: { lat: "19.43", lng: "-99.13" } });
  assert.equal(P.parseQrText("https://www.google.com/maps/search/?api=1&query=19.43,-99.13").type, "location");
});
test("parse: evento", () => {
  const r = P.parseQrText("BEGIN:VEVENT\nSUMMARY:Boda\\; Ana\nDTSTART:20261205T183000\nDTEND:20261206T010000\nLOCATION:Jardín\nEND:VEVENT");
  assert.deepEqual(r, { type: "event", fields: { title: "Boda; Ana", start: "2026-12-05T18:30", end: "2026-12-06T01:00", location: "Jardín", allDay: false } });
});
test("parse: cripto y redes", () => {
  assert.deepEqual(P.parseQrText("bitcoin:bc1qabcdefghijk?amount=0.5&label=Caf%C3%A9"),
    { type: "crypto", fields: { coin: "bitcoin", address: "bc1qabcdefghijk", amount: "0.5", label: "Café" } });
  assert.deepEqual(P.parseQrText("https://instagram.com/taller"), { type: "social", fields: { network: "instagram", handle: "taller" } });
});
test("parse: lo demás es texto", () => {
  assert.deepEqual(P.parseQrText("Hola mundo"), { type: "text", fields: { text: "Hola mundo" } });
});

// ---------- hoja de impresión ----------
test("hoja: A4 con códigos de 5 cm, 5 mm de separación y 10 mm de margen", () => {
  const r = SH.layoutSheet({ page: "a4", sizeMm: 50, gapMm: 5, marginMm: 10, aspect: 1 });
  assert.equal(r.pageW, 210);
  assert.equal(r.pageH, 297);
  assert.equal(r.cols, 3);
  assert.equal(r.rows, 5);
  assert.equal(r.items.length, 15);
  assert.equal(r.items[0].x, 25);
  assert.equal(r.items[1].x, 80);
});
test("hoja: respeta el número de copias y la proporción del marco", () => {
  const r = SH.layoutSheet({ page: "letter", sizeMm: 40, gapMm: 4, marginMm: 10, aspect: 1.25, copies: 7 });
  assert.equal(r.pageW, 215.9);
  assert.equal(r.items.length, 7);
  assert.equal(r.items[0].h, 50);
});
test("hoja: si no cabe ninguno devuelve cero", () => {
  assert.equal(SH.layoutSheet({ page: "a4", sizeMm: 400, gapMm: 5, marginMm: 10, aspect: 1 }).items.length, 0);
});

// ---------- enlace del diseño ----------
test("enlace: ida y vuelta conserva el diseño", () => {
  const doc = { type: "url", content: { url: { url: "a.com/ñ" } }, style: { dots: "dots" }, logo: { src: "data:image/svg+xml,x", icon: "wifi" }, frame: { type: "bubble" } };
  const back = SC.decodeShare(SC.encodeShare(doc));
  assert.equal(back.content.url.url, "a.com/ñ");
  assert.equal(back.style.dots, "dots");
  assert.equal(back.logo.icon, "wifi");
});
test("enlace: no incluye imágenes subidas (son demasiado grandes)", () => {
  const doc = { type: "url", content: {}, style: {}, logo: { src: "data:image/png;base64,AAAA", icon: "" }, frame: {} };
  assert.equal(SC.decodeShare(SC.encodeShare(doc)).logo.src, "");
});
test("enlace: texto basura devuelve null", () => {
  assert.equal(SC.decodeShare("%%%no-es-valido"), null);
  assert.equal(SC.decodeShare(""), null);
});

// ---------- colores del logo ----------
test("paleta: encuentra el color principal e ignora blancos y transparentes", () => {
  const px = [];
  for (let i = 0; i < 60; i++) px.push(200, 30, 40, 255);
  for (let i = 0; i < 30; i++) px.push(20, 60, 160, 255);
  for (let i = 0; i < 100; i++) px.push(255, 255, 255, 255);
  for (let i = 0; i < 100; i++) px.push(0, 0, 0, 0);
  const cols = PAL.dominantColors(Uint8ClampedArray.from(px), 3);
  assert.equal(cols.length, 2);
  assert.equal(cols[0], "#C81E28");
  assert.equal(cols[1], "#143CA0");
});

test("share: el enlace no lleva bg.image ni logo.original subidos", () => {
  const doc = { type: "url", content: { url: { url: "a.com" } },
    style: { bg: { image: { src: "data:image/png;base64,AAAA", opacity: 0.3 } } },
    logo: { src: "data:image/png;base64,BBBB", original: "data:image/png;base64,CCCC", icon: "" } };
  const back = SC.decodeShare(SC.encodeShare(doc));
  assert.equal(back.style.bg.image.src, "");
  assert.equal(back.style.bg.image.opacity, 0.3);
  assert.equal(back.logo.src, "");
  assert.equal(back.logo.original, "");
  const icon = SC.decodeShare(SC.encodeShare(Object.assign({}, doc, { logo: { src: "data:image/svg+xml,a", original: "data:image/svg+xml,a", icon: "wifi" } })));
  assert.equal(icon.logo.original, "data:image/svg+xml,a");
});

test("share: con un icono el enlace lleva el original y no el PNG compuesto", () => {
  const doc = { type: "url", content: { url: { url: "a.com" } }, style: {},
    logo: { src: "data:image/png;base64," + "A".repeat(5000), original: "data:image/svg+xml,a", icon: "wifi", shape: "circle" } };
  const back = SC.decodeShare(SC.encodeShare(doc));
  assert.equal(back.logo.src, "");
  assert.equal(back.logo.original, "data:image/svg+xml,a");
  assert.ok(SC.encodeShare(doc).length < 1000);
});
