# QR Studio: compatibilidad, diseño avanzado y exportación — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que todo QR de QR Studio se lea con la cámara de iPhone y Android, y añadir las 7 opciones de diseño y las 4 de exportación aprobadas.

**Architecture:** Se mantiene qr-code-styling. `render.js` sigue componiendo un único SVG, pero ahora lo retoca después de generarlo (color por esquina, tamaño de módulo) y añade capas nuevas (imagen de fondo, marcos nuevos). La exportación parte de ese SVG: EPS con un conversor propio, PNG/JPG con ppp escritos en los bytes y PDF con sangrado. La lógica pura va en `js/core/*.js` (UMD, probada en Node) y la parte de DOM en `js/*.js` (probada en e2e).

**Tech Stack:** HTML/CSS/JS sin compilación, qr-code-styling 1.9.2, jsQR 1.4.0, jsPDF, opentype.js 1.3.4 (nuevo), `node:test`, puppeteer-core.

**Spec:** `docs/superpowers/specs/2026-11-30-diseno-exportacion-compatibilidad-design.md`

## Global Constraints

- Solo códigos estáticos; nada sale del navegador; sin servidores ni CDN (la CSP solo permite el propio sitio).
- Sin compilación: archivos `.js` cargados con `<script>`; los módulos `core/` usan el patrón UMD de `encode.js`.
- Interfaz y mensajes en español, con el tono actual (tú, frases cortas, sin jerga).
- `npm test` y `npm run test:e2e` pasan al final de cada tarea.
- Todo dato externo (localStorage, biblioteca importada, enlace del diseño) pasa por `sanitize.sanitizeDoc`.
- Los diseños v2 ya guardados se abren con el mismo aspecto.
- Avisar, no bloquear: la descarga de un diseño ilegible pide confirmación y no se impide.
- Rangos: `dotScale` 0.6–1; intensidad de la imagen de fondo 0.1–0.7 (por defecto 0.35); de 2 a 5 paradas de degradado; tope de 6000 px de lado en ráster.
- Fuentes del marco: Bricolage Grotesque, Inter, DM Serif Display, Space Mono, Caveat y Archivo Black (SIL OFL, subconjunto latino).
- Commits sin líneas de coautoría de Claude (preferencia del usuario).
- Cada vez que se añada un archivo que la app carga, se sube `CACHE` en `sw.js` y se añade a `ASSETS`.

## Review Focus

1. **Diseños antiguos** (localStorage `qrstudio.trabajo.v2`, biblioteca JSON exportada, enlaces `#d=`), con `c1/c2`, `eyes.same` o `mode:"geo"`, deben abrir igual que antes → prueba en la Tarea 3.
2. **Imágenes enormes o raras** (foto de 8000 px, SVG sin `width/height`, GIF) como fondo o logo: se reducen sin congelar la página → prueba en la Tarea 7.
3. **Límite de canvas de Safari en iPhone** (unos 16,7 MP) al exportar a 600 ppp: mensaje claro, nunca una descarga en blanco → prueba en la Tarea 11.
4. **CSV de Excel en español**: BOM UTF-8, separador `;`, encabezados con acentos y mayúsculas («Contraseña»), campos con comillas y comas → prueba en la Tarea 14.
5. **Texto del marco con caracteres que la fuente no tiene** (emoji, «ẞ»): la vista previa no se rompe y el EPS omite el glifo sin fallar → pruebas en las Tareas 9 y 13.

---

## Etapa 1 — Compatibilidad iPhone / Android

### Task 1: Contenido compatible con las dos cámaras

**Files:**
- Modify: `js/core/encode.js` (tipos `location`, `event`, `crypto`)
- Modify: `js/core/parse.js:114`
- Modify: `tests/encode.test.js:90-98`, `tests/extras.test.js:38-40`
- Create: `docs/compatibilidad.md`

**Interfaces:**
- Produces: `TYPES.location.fields` sin el campo `mode`; `parseQrText("geo:…")` devuelve `{ type:"location", fields:{ lat, lng } }`.

- [ ] **Step 1: Reescribir las pruebas**

```js
test("ubicación: siempre enlace universal de Google Maps", () => {
  assert.equal(E.build("location", { lat: "19.4326", lng: "-99.1332", mode: "geo" }).data,
    "https://www.google.com/maps/search/?api=1&query=19.4326,-99.1332");
  assert.ok(!E.TYPES.location.fields.some((f) => f.key === "mode"));
});
test("evento: sin hora de fin añade DTEND una hora después", () => {
  const r = E.build("event", { title: "Cena", start: "2026-12-05T23:30" });
  assert.match(r.data, /DTSTART:20261205T233000\nDTEND:20261206T003000/);
});
test("evento de todo el día no cambia", () => {
  assert.match(E.build("event", { title: "X", start: "2026-12-05", allDay: true }).data, /DTEND;VALUE=DATE:20261206/);
});
test("cripto: la ayuda menciona la billetera instalada", () => {
  assert.match(E.TYPES.crypto.fields.find((f) => f.key === "address").help, /billetera instalada/);
});
// extras.test.js
test("parse: geo: se convierte en ubicación sin modo", () => {
  assert.deepEqual(P.parseQrText("geo:19.43,-99.13"), { type: "location", fields: { lat: "19.43", lng: "-99.13" } });
});
```

Borra el caso antiguo que esperaba `geo:` como salida.

- [ ] **Step 2: Ejecuta `npm test`.** Lo esperado: FALLAN las 5 pruebas nuevas.
- [ ] **Step 3: Implementa.** En `location`, quita el campo `mode` y `defaults`, y `build` siempre devuelve la URL de Google Maps. En `event`, si no hay fin y no es de todo el día, `DTEND` = inicio + 60 min (calculado con `Date.UTC` a partir de `s.ms`, con formato `YYYYMMDDTHHMMSS`). En `crypto.address`, añade `help: "Se abre en el teléfono solo si tiene una billetera de esa moneda instalada."`. En `parse.js:114`, quita `mode`.
- [ ] **Step 4: Ejecuta `npm test`.** Lo esperado: PASA todo.
- [ ] **Step 5: Escribe `docs/compatibilidad.md`.** Una tabla con los 12 tipos y estas columnas: Tipo, Contenido de prueba, Resultado esperado en iPhone (Cámara, iOS 17+), Resultado esperado en Android (Cámara/Google Lens), ✔ iPhone, ✔ Android. Para Cripto, el resultado esperado es «abre la billetera si hay una instalada».
- [ ] **Step 6: Commit** `git commit -m "Compatibilidad iPhone/Android: ubicación universal, fin de evento por defecto y aviso de billetera"`

### Task 2: Confirmación al exportar un diseño ilegible

**Files:**
- Modify: `index.html` (nuevo `<dialog class="small-dialog" id="unreadableDlg">`)
- Modify: `js/app.js` (`runVerify`, `download`, `copyImage`, `share`, `runBatch`; abrir la Hoja en `js/extras.js`)
- Test: `tests/e2e/browser.js`

**Interfaces:**
- Produces: `async function confirmReadable(): Promise<boolean>` en `app.js`, expuesta como `window.QRS.app.confirmReadable` para que la use `extras.js`. Devuelve `true` si la última verificación está bien o sin resultado (`ok === null`), o si el usuario elige «Descargar igual».

- [ ] **Step 1: Prueba e2e.** Fondo `#FFFFFF` y módulos `#F5F5F5`, espera la verificación y pulsa Descargar. Comprueba que `#unreadableDlg` está abierto, que el título es «Este código no se pudo leer» y que el botón por defecto es «Volver al diseño». Pulsa «Descargar igual» y comprueba que se descarga.
- [ ] **Step 2: Ejecuta `npm run test:e2e`.** Lo esperado: FALLA esa comprobación.
- [ ] **Step 3: Implementa.** Guarda el último resultado de `runVerify` en `lastVerify`. Si al llamar `lastVerify` está pendiente, espera a la verificación en curso. El texto del diálogo: «Puede que tampoco funcione en los teléfonos. Revisa los avisos de “¿Se podrá escanear?”.» Llama a `confirmReadable()` al principio de las 5 acciones de exportar.
- [ ] **Step 4: Ejecuta `npm run test:e2e`.** Lo esperado: PASA.
- [ ] **Step 5: Commit** `git commit -m "Pide confirmación antes de exportar un código que no se lee"`

---

## Etapa 2 — Modelo de datos

### Task 3: Campos nuevos en el documento, con migración

**Files:**
- Modify: `js/core/sanitize.js`, `js/app.js:14-27` (`DEFAULT_DOC`, `DEFAULT_PREFS`, `PRESETS`), `js/core/share.js`
- Modify: todos los usos de `fill.c2`, `bg.c2` y `eyes.same` (`app.js:501,588-590,618,770-776,828`, `extras.js:351-352`, `render.js:45-73,109`)
- Test: `tests/sanitize.test.js`, `tests/extras.test.js`

**Interfaces:**
- Produces (forma del documento, la usan todas las tareas siguientes):

```js
style.fill = { mode: "solid"|"linear"|"radial", c1: "#RRGGBB" /* color liso */, stops: [{offset:0..1, color}] /* 2..5, ordenadas */, angle }
style.bg   = { mode: "solid"|"linear"|"radial"|"transparent", c1, stops, angle, radius,
               image: { src: "" | "data:image/...", opacity: 0.1..0.7 } }
style.eyes = { mode: "same"|"custom"|"each", frame, dot, corners: [{frame,dot},{frame,dot},{frame,dot}] } // TL, TR, BL
style.dotScale = 0.6..1
logo = { src /* PNG compuesto que recibe la librería */, original /* imagen subida */, icon, size, margin, hideDots,
         shape: "original"|"circle"|"rounded", plate: { on, color, padding: 0..0.3 }, border: { width: 0..0.1, color } }
frame = { type, text, text2 /* ≤40 */, icon /* id de icons.js o "" */, font /* id de fuente */, showPassword: true, color, textColor }
prefs = { format: "png"|"jpg"|"webp"|"svg"|"pdf"|"eps", size, dpi: 72|300|600, unit: "cm"|"mm"|"in",
          physical /* ancho en `unit` */, bleedMm: 0|3|5, cropMarks, name }
```

  - Ids de marco válidos: `none, border, label-bottom, label-top, bubble, viewfinder, wifi-card, sticker, table-tent`.
  - Ids de fuente: `bricolage, inter, dm-serif, space-mono, caveat, archivo-black`.
  - `sanitize.FONT_IDS` y `sanitize.FRAME_IDS` exportados.
  - `c2` deja de existir. `c1` se conserva solo como color del modo Liso (ajuste al spec: el modo Liso necesita un color propio; los degradados usan exclusivamente `stops`).

- [ ] **Step 1: Pruebas de migración y límites**

```js
test("migra c1/c2 a stops y conserva c1 como color liso", () => {
  const d = S.sanitizeDoc({ style: { fill: { mode: "linear", c1: "#B3124F", c2: "#D35400", angle: 45 } } }, D, ids);
  assert.deepEqual(d.style.fill.stops, [{ offset: 0, color: "#B3124F" }, { offset: 1, color: "#D35400" }]);
  assert.equal(d.style.fill.c1, "#B3124F");
  assert.equal("c2" in d.style.fill, false);
});
test("stops: recorta a 5, ordena, rellena hasta 2 y limita offset", () => { /* 7 paradas → 5; [{offset:2}] → offset 1; 1 parada → 2 */ });
test("eyes.same booleano migra a mode", () => {
  assert.equal(S.sanitizeDoc({ style: { eyes: { same: false } } }, D, ids).style.eyes.mode, "custom");
  assert.equal(S.sanitizeDoc({ style: { eyes: { same: true } } }, D, ids).style.eyes.mode, "same");
});
test("dotScale, opacidad de imagen, plate.padding y border.width se limitan", () => { /* 0.2→0.6, 0.9→0.7, 1→0.3, 1→0.1 */ });
test("bg.image.src y logo.original solo aceptan data:image", () => { /* "javascript:x" → "" */ });
test("frame: tipo y fuente desconocidos vuelven al valor por defecto; text2 se corta a 40", () => {});
test("ubicación guardada con mode geo se abre sin modo", () => {
  assert.equal("mode" in S.sanitizeDoc({ type: "location", content: { location: { lat: "1", lng: "2", mode: "geo" } } }, D, ids).content.location, false);
});
test("documento v2 completo (fixture) sale idéntico salvo los campos nuevos", () => {});
// extras.test.js
test("share: el enlace no lleva bg.image ni logo.original subidos", () => {});
```

`D` es una copia de `DEFAULT_DOC`. Muévela a `tests/fixtures/default-doc.js` y, en el navegador, a `js/core/defaults.js` (UMD, `QRS.defaults`), para que la usen tanto app.js como las pruebas.

- [ ] **Step 2: Ejecuta `npm test`.** Lo esperado: FALLAN.
- [ ] **Step 3: Implementa** `sanitizeDoc` con los campos nuevos y crea `js/core/defaults.js` con `DEFAULT_DOC`, `DEFAULT_PREFS` y `PRESETS`. Ajusta `render.js`, `app.js` y `extras.js` para que lean `stops` y `eyes.mode` (por ahora con el mismo aspecto: `custom` se comporta como el antiguo `same:false`). En `share.js`, vacía `bg.image.src` y `logo.original` cuando no es un icono. Añade `defaults.js` a `index.html` antes de `sanitize.js` y súbelo a `sw.js`.
- [ ] **Step 4: Ejecuta `npm test && npm run test:e2e`.** Lo esperado: PASA, con los 8 estilos listos idénticos.
- [ ] **Step 5: Commit** `git commit -m "Modelo de diseño ampliado con migración de diseños guardados"`

---

## Etapa 3 — Diseño

### Task 4: Degradados de 2 a 5 colores

**Files:**
- Create: `js/gradient-editor.js`, `tests/gradient.test.js`
- Modify: `js/render.js` (`paint`, `gradientDef`), `js/app.js` (`colorsForChecks`, enlazar el editor), `index.html` (sustituir los segundos `.color` de módulos y fondo por `<div class="grad" data-grad="style.fill">` / `data-grad="style.bg"`), `css/style.css`
- Create: `js/core/stops.js` (lógica pura)

**Interfaces:**
- Produces: `QRS.stops = { addStop(stops, offset): stops, removeStop(stops, i): stops, moveStop(stops, i, offset): { stops, index }, colorAt(stops, offset): "#RRGGBB" }`. Funciones puras que siempre devuelven entre 2 y 5 paradas ordenadas; `moveStop` devuelve el nuevo índice tras reordenar.
- Produces: `QRS.gradientEditor.mount(el, { get(): stops, set(stops), openColor(index, anchorEl) })`.
- `checks.analyze` recibe `fg`/`bg` con todos los colores de las paradas (lo construye `colorsForChecks`).

- [ ] **Step 1: Pruebas puras**

```js
test("addStop interpola el color y respeta el máximo de 5", () => {
  assert.equal(St.addStop([{offset:0,color:"#000000"},{offset:1,color:"#FFFFFF"}], 0.5)[1].color, "#808080");
});
test("removeStop no baja de 2", () => {});
test("moveStop reordena y devuelve el índice nuevo", () => {});
```

- [ ] **Step 2: Ejecuta `npm test`.** Lo esperado: FALLAN.
- [ ] **Step 3: Implementa `stops.js`** (la interpolación es RGB lineal y redondeada). En `render.js`, `paint` pasa `fill.stops` a `colorStops` y `gradientDef` emite un `<stop>` por parada.
- [ ] **Step 4: Implementa el editor.** Es una barra con `linear-gradient` y un tirador por parada (`role="slider"`, `aria-valuenow` = %, `aria-valuetext` = «#RRGGBB al 40 %»). Interacciones: arrastrar con pointer events; clic en una zona vacía añade una parada; flechas ±1, Mayús+flechas ±10, Supr quita; un botón «Quitar» visible si hay más de 2. Para elegir el color reutiliza el selector de `colorpicker.js`. Cada cambio llama a `commit("style.fill.stops", …)`, y el arrastre usa una sola entrada de deshacer por gesto (`checkpoint`).
- [ ] **Step 5: e2e.** Con un degradado de 4 paradas (`#17212B`, `#2B3BD6`, `#7A1E3A`, `#1F5135`) el código se lee. Si una parada es `#F0F0F0` sobre fondo blanco, aparece el aviso «Poco contraste».
- [ ] **Step 6: Ejecuta `npm test && npm run test:e2e`** → PASA. **Commit** `"Degradados de hasta 5 colores con paradas arrastrables"`.

### Task 5: Color propio en cada esquina

**Files:**
- Create: `js/core/corners.js`, `tests/corners.test.js`
- Modify: `js/render.js` (después de `libSvg` en `compose` y en `tile`), `index.html` (sección Color → Esquinas), `js/app.js`

**Interfaces:**
- Produces: `QRS.corners.cornerIndex(x: number, y: number, qrSize: number): 0|1|2`. Devuelve 0 (sup. izq.), 1 (sup. der.) o 2 (inf. izq.) según en qué mitad caen `x` e `y`.
- Produces (render.js, interno): `recolorCorners(svgDoc, corners)`. Busca los `rect` cuyo `clip-path` apunta a ids que empiezan por `clip-path-corners-square-color-` o `clip-path-corners-dot-color-` (compruébalo en el SVG real: los ids de color siguen el patrón `corners-square-color-{t}-{r}-{instanceId}`) y cambia su `fill` por `corners[i].frame` o `corners[i].dot`.

- [ ] **Step 1: Prueba pura** de `cornerIndex` para (10,10,300)→0, (280,10,300)→1, (10,280,300)→2.
- [ ] **Step 2: Ejecuta `npm test`** → FALLA. **Step 3:** implementa. Con `eyes.mode === "each"` no se pasa color de esquina a la librería y se llama a `recolorCorners`; con `custom`, se mantiene el comportamiento actual.
- [ ] **Step 4: UI.** Segmentado «Como los módulos / Un color / Cada esquina». Con «Cada esquina», 3 filas: una miniatura de la esquina (`tile`) y dos `.color` (`style.eyes.corners.N.frame` y `.dot`). Añade a `colorsForChecks` los 6 colores.
- [ ] **Step 5: e2e.** Con esquinas rojo, verde y azul, el píxel del centro de cada esquina en el PNG tiene su color y el código se lee.
- [ ] **Step 6: Ejecuta `npm test && npm run test:e2e`** → PASA. **Commit** `"Color propio para cada esquina"`.

### Task 6: Tamaño de módulo

**Files:**
- Modify: `js/render.js`, `js/core/checks.js`, `index.html` (Forma → deslizador «Tamaño de los módulos» 60–100 %), `js/app.js`
- Test: `tests/checks.test.js`

**Interfaces:**
- Consumes: `style.dotScale`.
- Produces: `checks.analyze(o)` acepta `o.dotScale` (por defecto 1). `minPrintCm(moduleCount, quiet, dotScale = 1)` divide el resultado entre `dotScale` (redondeado hacia arriba a 0.1).

- [ ] **Step 1: Pruebas**

```js
test("módulos al 70 % suben el tamaño mínimo y avisan", () => {
  const r = C.analyze({ fg:["#000000"], bg:["#FFFFFF"], ecc:"M", logo:0, quiet:4, moduleCount:29, dotScale:0.7 });
  assert.ok(r.find((c) => c.id === "dots" && c.level === "warn" && /imprímelo más grande/i.test(c.detail)));
  assert.equal(C.minPrintCm(29, 4, 0.7), 2.1);
});
test("dotScale 1 no añade aviso", () => {});
```

Aviso con `dotScale < 0.76`: el título es «Módulos finos» y el detalle «Se leen peor de lejos: imprímelo más grande.».
- [ ] **Step 2: Ejecuta `npm test`** → FALLA. **Step 3:** implementa en `checks.js`. En `render.js`, cuando `dotScale < 1` y `dots ∈ {square, dots}`, a cada hijo de `clipPath[id^="clip-path-dot-color-"]` se le aplica `transform="translate(cx cy) scale(s) translate(-cx -cy)"`, con `cx, cy` sacados del `getBBox` equivalente (atributos `x/y/width/height` en `rect`, `cx/cy` en `circle` y, en `path`, el centro de la celda: compruébalo en el SVG real). Con otros estilos, el deslizador queda `disabled` y aparece la nota «Disponible con Cuadrados y Puntos».
- [ ] **Step 4: e2e.** «Puntos» al 60 % se sigue leyendo y «Redondeados» deja el deslizador desactivado.
- [ ] **Step 5: Ejecuta `npm test && npm run test:e2e`** → PASA. **Commit** `"Tamaño de módulo para Cuadrados y Puntos"`.

### Task 7: Imagen de fondo

**Files:**
- Create: `js/core/imagestats.js`, `tests/imagestats.test.js`
- Modify: `js/render.js` (capa `<image>` recortada a la tarjeta), `js/core/checks.js`, `js/app.js` (subida, reducción, intensidad), `index.html` (Color → «Imagen de fondo»)

**Interfaces:**
- Produces: `QRS.imagestats.lumaStats(rgba: Uint8ClampedArray, opacity: number, baseHex: string): { p10, p90, mean }`. Calcula la luminancia relativa de cada píxel ya mezclado con `baseHex` según `opacity`.
- Produces: `checks.analyze(o)` acepta `o.bgImage = { p10, p90 }`. El contraste se calcula entre cada color de módulo y la luminancia del peor percentil (`p90` si los módulos son oscuros), con los mismos umbrales actuales (3 y 4.5). El título del aviso es «Imagen de fondo con poco contraste» y la corrección `{ label: "Bajar la intensidad", action: "bg-image-soft" }` pone `opacity = 0.2`.

- [ ] **Step 1: Pruebas puras**: una imagen negra al 0.35 sobre `#FFFFFF` da `mean ≈ 0.65 ± 0.02` en luminancia mezclada; al 0.7 el aviso es `bad` con módulos `#17212B`.
- [ ] **Step 2: Ejecuta `npm test`** → FALLA. **Step 3:** implementa. La imagen se dibuja en `compose` dentro de `<clipPath>` con el mismo `rect rx` que la tarjeta, con `preserveAspectRatio="xMidYMid slice"` y `opacity`, encima del relleno de fondo y debajo del código. `lumaStats` se calcula en `app.js` sobre una copia a 64×64 cada vez que cambian la imagen, la intensidad o el fondo.
- [ ] **Step 4: Subida.** `shrinkImage(src, 1600)` (ya existe). Si la imagen supera 25 MP, se reduce en dos pasos para no bloquear la página. Los SVG sin tamaño se dibujan a 1600 px. Con `bg.mode === "transparent"` la sección queda desactivada y muestra la nota «Elige un fondo liso o degradado para usar una imagen».
- [ ] **Step 5: e2e.** Una foto de 8000×6000 generada en canvas se sube en menos de 3 s y el código se lee al 0.35. Al 0.7 con una foto oscura aparece el aviso y el botón «Bajar la intensidad» lo corrige.
- [ ] **Step 6: Ejecuta `npm test && npm run test:e2e`** → PASA. **Commit** `"Imagen de fondo con intensidad y aviso de contraste"`.

### Task 8: Logo con recorte, placa y borde

**Files:**
- Create: `js/logo.js`
- Modify: `js/app.js:600-698` (`useLogoFile`, `iconLogo`, `wireLogo`), `index.html` (Logo → «Forma», «Placa», «Borde»)
- Test: `tests/e2e/browser.js`

**Interfaces:**
- Produces: `QRS.logo.compose(originalSrc: string, opts: { shape, plate, border }): Promise<string>`. Devuelve un PNG `data:` de 512×512. Pasos: si `plate.on`, primero la placa (con la forma de `shape`); encima, la imagen recortada con esa forma y con `padding` de margen; por último el borde (un trazo interior de `border.width × 512`). `shape: "rounded"` usa un radio del 22 %.
- `logo.src` = resultado de `compose`; `logo.original` = la imagen subida (o el SVG del icono). Se recompone cuando cambian `original`, `shape`, `plate` o `border`.

- [ ] **Step 1: e2e.** Con forma círculo, placa blanca y borde `#2B3BD6` de 0.05, el píxel (0,0) del logo compuesto es transparente y el píxel en el radio menos 3 px es azul. El código se lee con la corrección H.
- [ ] **Step 2: Ejecuta `npm run test:e2e`** → FALLA. **Step 3:** implementa `compose` con canvas 2D (`arc`/`roundRect`, `clip`, `drawImage` con cover). Los diseños antiguos sin `original` usan `src` como original.
- [ ] **Step 4: Ejecuta `npm run test:e2e`** → PASA. **Commit** `"Logo con recorte, placa y borde"`.

### Task 9: Fuentes del marco

**Files:**
- Create: `fonts/{inter-700,dm-serif-400,space-mono-700,caveat-700,archivo-black-400}.{woff2,woff}` y `fonts/bricolage-700.woff` (obtenidos con `npm pack @fontsource/<familia>`, archivo `files/<familia>-latin-<peso>-normal.*`). Copia también la licencia OFL en `fonts/OFL-<familia>.txt`.
- Create: `js/fonts.js`
- Modify: `js/render.js` (`ensureFont`, `textWidth`, `fitSize`, `@font-face` incrustado), `js/font-data.js` (eliminar), `index.html`, `sw.js` (añadir los `.woff2`; los `.woff` se guardan en caché solo cuando se usan), `README.md` (Tecnologías)

**Interfaces:**
- Produces: `QRS.fonts = { LIST: [{ id, family, label, weight, file }], load(id): Promise<void>, base64(id): Promise<string>, woffBuffer(id): Promise<ArrayBuffer> }`. `family` es el nombre CSS interno («QRS Inter», etc.).
- `render.compose` usa `QRS.fonts.LIST.find(f => f.id === d.frame.font)` para la familia, el peso y el `@font-face` que incrusta.

- [ ] **Step 1: e2e.** Con cada una de las 6 fuentes y el texto «Escanéame ñ», el SVG exportado lleva un único `@font-face` con la familia elegida, el ancho medido del texto cambia entre fuentes y el código se lee. Con el texto «Hola 👋», la vista previa se dibuja sin error en consola.
- [ ] **Step 2: Ejecuta `npm run test:e2e`** → FALLA. **Step 3:** implementa. Si `load` falla (sin conexión y sin caché), se usa Bricolage y aparece el aviso «No se pudo cargar la fuente; se usa la predeterminada.». En la UI, un `select` en Marco y texto cuyas opciones llevan `style="font-family"` una vez cargadas.
- [ ] **Step 4: Ejecuta `npm test && npm run test:e2e`** → PASA. **Commit** `"Seis fuentes para el texto del marco, cargadas bajo demanda"`.

### Task 10: Marcos nuevos, subtítulo e icono

**Files:**
- Modify: `js/render.js` (`FRAMES`, `compose`), `js/app.js` (`frameGlyph` → miniaturas reales; campos `text2`, `icon`, `showPassword`), `index.html` (Marco y texto), `js/icons.js` (si hace falta un icono Wi-Fi para el marco)
- Create: `js/core/framelines.js`, `tests/framelines.test.js`

**Interfaces:**
- Produces: `render.FRAMES[id] = { label, text: bool, text2: bool, icon: bool }`. Valores: `label-bottom` y `label-top` → text, text2 e icon; `bubble` → text e icon; `viewfinder` → text; `wifi-card` → text, text2 e icon; `sticker` → text; `table-tent` → text, text2 e icon; `border`/`none` → nada.
- Produces: `QRS.framelines.wifiLines(doc): { title, lines: string[] }`. Si `doc.type === "wifi"`, devuelve `["Red: " + ssid]` y, si `frame.showPassword` y `enc !== "nopass"`, también `"Contraseña: " + password`. Si no es Wi-Fi, devuelve `[frame.text2]` (sin las vacías). `title` es `frame.text` (por defecto «Wi-Fi gratis»).

- [ ] **Step 1: Pruebas puras de `wifiLines`**: red abierta → 1 línea; `showPassword:false` → 1 línea; contenido de tipo URL → `[text2]`.
- [ ] **Step 2: Ejecuta `npm test`** → FALLA. **Step 3:** implementa los marcos en `compose`, reutilizando `T`, `LABEL`, `fitSize` y la fuente de la Tarea 9:
  - **wifi-card**: tarjeta vertical de ancho `CARD + 2*T`. Arriba, una cabecera de 200 de alto con el icono (64 px) y el título; luego el código; luego una línea de 90 de alto por cada línea de texto. El color de fondo es `frame.color` y el texto `frame.textColor`.
  - **sticker**: contorno blanco de grosor 60 que rodea el código y una etiqueta inferior, con un trazo exterior de 8 en `frame.color`.
  - **table-tent**: tarjeta de proporción 1:1.6 con el título arriba (116), el código y el subtítulo abajo (64).
  - En las etiquetas, `text2` va en una segunda línea más pequeña (60 % del tamaño) y el icono a la izquierda del texto, a la altura de la letra.
- [ ] **Step 4: Miniaturas de marcos.** `buildFrameTiles` dibuja cada marco con `compose` sobre un código de muestra (`SAMPLE`), igual que las miniaturas de forma.
- [ ] **Step 5: e2e.** Los 9 marcos se leen. La tarjeta Wi-Fi con un formulario Wi-Fi muestra en el SVG «Red: Casa» y «Contraseña: …»; al desmarcar la casilla, la contraseña desaparece.
- [ ] **Step 6: Ejecuta `npm test && npm run test:e2e`** → PASA. **Commit** `"Marcos tarjeta Wi-Fi, sticker y tarjeta de mesa; subtítulo e icono en el marco"`.

---

## Etapa 4 — Exportación

### Task 11: Unidades y PNG/JPG con ppp

**Files:**
- Create: `js/core/units.js`, `js/core/dpi.js`, `tests/units-dpi.test.js`
- Modify: `js/app.js` (`syncExportUI`, `makeFile`), `index.html` (export: «Resolución» Pantalla/300/600; tamaño físico con selector de unidad; «Hoja para imprimir» con la misma unidad), `js/extras.js` (hoja)

**Interfaces:**
- Produces: `QRS.units = { toMm(v, unit), fromMm(mm, unit), pxFor(physical, unit, dpi), format(mm, unit) }`. `format` devuelve «5 cm», «50 mm» o «1,97 in» con coma decimal.
- Produces: `QRS.dpi = { setPngDpi(bytes: Uint8Array, dpi): Uint8Array, setJpegDpi(bytes: Uint8Array, dpi): Uint8Array }`.
  - PNG: inserta o sustituye el chunk `pHYs` (px por metro = `round(dpi / 0.0254)`, unidad 1, con su CRC32) justo después de `IHDR`.
  - JPG: si hay APP0 JFIF, pone unidades = 1 y densidad X/Y = dpi; si no, inserta un APP0 JFIF tras SOI.
- Produces: `makeFile` lanza `Error("Demasiado grande: baja el tamaño o los ppp.")` si `px > 6000` o si `canvas.toBlob` devuelve null.

- [ ] **Step 1: Pruebas**

```js
test("pxFor: 5 cm a 300 ppp = 591 px", () => assert.equal(U.pxFor(5, "cm", 300), 591));
test("pxFor: 2 in a 600 ppp = 1200 px", () => assert.equal(U.pxFor(2, "in", 600), 1200));
test("setPngDpi escribe pHYs de 11811 px/m para 300 ppp y el CRC es válido", () => {});
test("setPngDpi sustituye un pHYs existente en vez de duplicarlo", () => {});
test("setJpegDpi actualiza la densidad JFIF", () => {});
```

Para las pruebas de PNG y JPG usa bytes fijos mínimos en `tests/fixtures/` (un PNG de 1×1 y un JPEG de 1×1).
- [ ] **Step 2: Ejecuta `npm test`** → FALLA. **Step 3:** implementa. Con 300/600 ppp, WebP desaparece del segmentado (vuelve en Pantalla) y el campo de tamaño se pide en la unidad física. La unidad se guarda en `prefs.unit` y la usan también el PDF y la Hoja (`sheet.js` sigue en mm por dentro).
- [ ] **Step 4: e2e.** Descarga un PNG de 5 cm a 300 ppp y comprueba que tiene 591 px de ancho y un `pHYs` de 11811. Si se piden 60 cm a 600 ppp, aparece el mensaje «Demasiado grande» y no se descarga nada.
- [ ] **Step 5: Ejecuta `npm test && npm run test:e2e`** → PASA. **Commit** `"Unidades cm/mm/in y PNG/JPG con ppp guardados en el archivo"`.

### Task 12: PDF con sangrado y marcas de corte

**Files:**
- Create: `js/core/bleed.js`, `tests/bleed.test.js`
- Modify: `js/app.js` (`makeFile` pdf), `index.html` (opciones del PDF)

**Interfaces:**
- Produces: `QRS.bleed.pageBox({ wMm, hMm, bleedMm, marks }): { pageW, pageH, artX, artY, marks: [{x1,y1,x2,y2}] }`. El margen de marcas es 8 mm si `marks` es true; cada marca es una línea de 5 mm separada 2 mm del corte.
- Produces: `QRS.bleed.outerColor(doc): "#RRGGBB" | null`. Devuelve `frame.color` si el marco tiene relleno (border, label-*, bubble, wifi-card, table-tent), `#FFFFFF` con sticker, el primer color del fondo si es liso o degradado, y `null` si el fondo es transparente sin marco.

- [ ] **Step 1: Pruebas**: un diseño de 50×50 con 3 mm y marcas da una página de 72×72 con el arte en (11,11); `outerColor` de un fondo transparente sin marco es `null`.
- [ ] **Step 2: Ejecuta `npm test`** → FALLA. **Step 3:** implementa. En el PDF, primero se rellena con `outerColor` el rectángulo del arte ampliado por el sangrado, después va la imagen del diseño y por último las marcas (0,25 pt, en negro de registro `#000000`). Si `outerColor === null`, las opciones de sangrado se desactivan y aparece la nota «Sin fondo no hace falta sangrado».
- [ ] **Step 4: e2e.** El PDF de 5 cm con 3 mm tiene un MediaBox de (50+6+16) mm convertidos a pt (tolerancia ±0,5).
- [ ] **Step 5: Ejecuta `npm test && npm run test:e2e`** → PASA. **Commit** `"PDF con sangrado y marcas de corte"`.

### Task 13: Exportar a EPS

**Files:**
- Create: `js/core/eps.js`, `tests/eps.test.js`, `js/vendor/opentype.min.js` (opentype.js 1.3.4, MIT; añade su licencia en un comentario de cabecera)
- Modify: `js/app.js` (formato `eps`, carga diferida de opentype con `<script>` dinámico), `index.html` (botón EPS), `.github/workflows/pruebas.yml` (`sudo apt-get install -y ghostscript`), `tests/e2e/browser.js`, `README.md`

**Interfaces:**
- Produces (pura, probada en Node):
  - `QRS.eps.pathToPs(d: string, m: [a,b,c,d,e,f]): string`. Admite M L H V C S Q T A Z (absolutos y relativos); los arcos se convierten a Bézier cúbicas (máximo 90° por segmento) y las cuadráticas a cúbicas; aplica la matriz `m`; salida en `moveto/lineto/curveto/closepath` con 3 decimales.
  - `QRS.eps.shading(stops, kind: "linear"|"radial", geom): string`. Devuelve un diccionario `shfill` de tipo 2 o 3 con una función de tipo 3 que une funciones de tipo 2, una por tramo.
  - `QRS.eps.imageHex(rgba, w, h, baseHex): string`. Devuelve RGB en hexadecimal ya compuesto sobre `baseHex`.
  - `QRS.eps.wrap(body, wPt, hPt, title): string`. Pone la cabecera `%!PS-Adobe-3.0 EPSF-3.0`, `%%BoundingBox: 0 0 ⌈w⌉ ⌈h⌉`, `%%HiResBoundingBox`, `%%Title`, `%%Creator: QR Studio`, `%%LanguageLevel: 3` y `showpage`.
- Produces (DOM, en `eps.js` y solo en el navegador): `QRS.eps.fromSvg(svgText: string, { widthPt, getFont(familyId): Promise<opentype.Font> }): Promise<string>`.
  - Recorre el árbol acumulando la matriz (`<svg>` anidado con x/y/viewBox, `transform`, `gradientTransform`).
  - Admite `rect` (con rx), `circle`, `ellipse`, `path`, `clipPath` (`gsave … clip … grestore`), los rellenos `url(#grad)`, `<image>` y `<text>`.
  - `<image>`: se rasteriza a como mucho 1000 px y se compone sobre el color de fondo (o `#FFFFFF` si es transparente).
  - `<text>`: `font.getPath(text, x, y, size).toPathData()` → `pathToPs`. Los glifos que la fuente no tiene se omiten.

- [ ] **Step 1: Pruebas puras**

```js
test("pathToPs: rect simple", () => assert.equal(Eps.pathToPs("M0 0H10V10H0Z", [1,0,0,1,0,0]),
  "0 0 moveto 10 0 lineto 10 10 lineto 0 10 lineto closepath"));
test("pathToPs: comandos relativos y arco de 180° dan 2 curveto", () => {});
test("pathToPs: invierte Y con la matriz [1,0,0,-1,0,h]", () => {});
test("shading: 3 paradas → función tipo 3 con 2 subfunciones y Bounds [0.5]", () => {});
test("wrap: BoundingBox redondea hacia arriba y empieza por %!PS-Adobe-3.0 EPSF-3.0", () => {});
```

- [ ] **Step 2: Ejecuta `npm test`** → FALLA. **Step 3:** implementa las funciones puras. **Step 4:** implementa `fromSvg` y el botón EPS. El tamaño en puntos sale de la medida física (`units.toMm × 72/25.4`) y, en modo Pantalla, se usan 5 cm. El EPS también se añade a los formatos del lote.
- [ ] **Step 5: e2e.** Si `gs` está en PATH (`GS_PATH` o `gs`/`gswin64c`), por cada uno de los 8 estilos listos, más un marco con texto, un degradado de 4 colores y un logo: exporta el EPS, ejecuta `gs -dSAFER -dEPSCrop -sDEVICE=png16m -r300 -o out.png in.eps`, lee el PNG con jsQR y compara con el contenido. Además, un marco con el texto «Hola 👋» exporta un EPS sin errores (`gs` termina con código 0). `getFont` usa `QRS.fonts.woffBuffer` + `opentype.parse`. Si no hay `gs`, la prueba se salta y lo anuncia en consola («EPS: Ghostscript no encontrado, prueba omitida»).
- [ ] **Step 6: Ejecuta `npm test && npm run test:e2e`** → PASA (en CI con Ghostscript). **Commit** `"Exportar a EPS con texto en curvas"`.

### Task 14: Lote desde CSV con columnas

**Files:**
- Modify: `js/core/batch.js`, `tests/zip-batch.test.js`, `js/app.js:1242-1309` (lote), `index.html` (diálogo del lote: segmentado «Lista simple / CSV con columnas», selector de tipo, tabla de asignación, «Descargar plantilla CSV», lista de filas con error)

**Interfaces:**
- Produces:
  - `batch.parseCsv(text): string[][]`. Quita el BOM, detecta el separador (`,` `;` o tabulador) y admite campos entre comillas con saltos de línea dentro.
  - `batch.autoMap(headers: string[], fields: [{key,label}]): (string|null)[]`. Compara los encabezados en minúsculas y sin acentos con `key` o `label` del campo. También reconoce las claves especiales `"_name"` («nombre del archivo», «archivo», «file», «name»), `"_frameText"` («texto del marco», «marco») y `"_frameText2"` («subtítulo», «subtitulo del marco»).
  - `batch.buildRows(rows: string[][], mapping, type, encode): { ok: [{ name, fields, data, frameText, frameText2 }], errors: [{ row: number /* 1 = primera fila de datos */, message }] }`. Valida con `encode.build` y toma el primer error del campo como mensaje.
  - `batch.templateCsv(type, encode): string`. Devuelve la fila de encabezados (las etiquetas del tipo, más «Nombre del archivo» y «Texto del marco») y una fila de ejemplo, separadas por `;` y con BOM.

- [ ] **Step 1: Pruebas**

```js
test("parseCsv: BOM, ; y comillas con salto de línea", () => {
  assert.deepEqual(B.parseCsv('﻿Red;Contraseña\n"Casa; 2";"a\nb"\n'), [["Red","Contraseña"],["Casa; 2","a\nb"]]);
});
test("autoMap: «Nombre de la red» y «CONTRASEÑA» se asignan a ssid y password", () => {});
test("buildRows: fila sin contraseña WPA da error en la fila 2 y las demás salen", () => {});
test("buildRows: texto del marco por fila", () => {});
test("templateCsv(wifi) incluye Nombre de la red;Seguridad;Contraseña", () => {});
```

- [ ] **Step 2: Ejecuta `npm test`** → FALLA. **Step 3:** implementa. En `runBatch`, cada fila usa una copia del documento actual con `type`, `content[type] = fields` y, si los hay, `frame.text` y `frame.text2`. El resumen dice «{n} códigos listos, {m} filas con errores» y debajo aparece la lista de errores («Fila 3: Escribe la contraseña…»). La «Lista simple» sigue funcionando como hoy.
- [ ] **Step 4: e2e.** Un CSV Wi-Fi con 3 filas (una sin contraseña) da un ZIP con 2 PNG que se leen como `WIFI:` y el mensaje de error de la fila 2.
- [ ] **Step 5: Ejecuta `npm test && npm run test:e2e`** → PASA. **Commit** `"Lote desde CSV con columnas, plantilla y errores por fila"`.

### Task 15: Cierre

**Files:**
- Modify: `README.md` (funciones nuevas, nueva cifra de pruebas, opentype.js y las fuentes en Tecnologías), `sw.js` (versión de caché final), `package.json` (`version: "2.1.0"`)

- [ ] **Step 1: e2e completo**: los 8 tamaños de pantalla, los 12 tipos, los 8 estilos listos y los 9 marcos se leen; no hay errores en consola.
- [ ] **Step 2: Sin conexión.** Con el service worker activo, se pone la página sin conexión y se recarga: carga, cambia de fuente (ya en caché) y exporta PNG, SVG y PDF.
- [ ] **Step 3: Ejecuta `npm test && npm run test:e2e`** → PASA. **Commit** `"QR Studio 2.1: documentación y versión"`.
- [ ] **Step 4: Pide al usuario** que complete `docs/compatibilidad.md` con un iPhone y un Android reales.
