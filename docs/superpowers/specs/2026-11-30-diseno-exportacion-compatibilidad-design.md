# QR Studio — compatibilidad iPhone/Android, diseño avanzado y exportación profesional

Fecha: 2026-11-30 · Estado: pendiente de aprobación

## Intención

Que QR Studio sea un generador profesional y completo de **códigos QR estáticos** (se crean en el navegador,
sin servidor ni cuenta, como hoy), comparable a los generadores conocidos (QR Code Monkey, QR Code Generator,
Uniqode), y que **todo código que salga de la app se lea con la cámara normal de un iPhone y de un Android**,
sin instalar nada.

## Objetivos

1. **Compatibilidad iPhone/Android** en todos los tipos de contenido.
2. **Diseño**: degradados de 2 a 5 colores con paradas que se arrastran; color propio en cada una de las 3 esquinas;
   imagen de fondo con opacidad; tamaño de módulo; logo con recorte, placa y borde; marcos nuevos
   (tarjeta Wi-Fi, sticker, tarjeta de mesa) y marcos con dos líneas de texto o un icono; fuente del texto del marco.
3. **Exportación**: EPS; PNG/JPG con 300 o 600 ppp guardados en el archivo; medidas en cm, mm o pulgadas;
   PDF con sangrado; lote desde CSV con columnas que rellenan los campos de cada tipo y el texto del marco.

## Fuera de alcance

- QR dinámicos, estadísticas, acortador o cualquier servidor.
- Los 7 arreglos de acabado de la revisión anterior (se harán por separado).
- Un motor de dibujo propio (opción B descartada).

## Antiobjetivos (fracaso aunque funcione)

- Que un diseño por defecto o un estilo listo deje de leerse en algún teléfono.
- Que la app deje de funcionar sin conexión, o que la carga inicial se vuelva notablemente más lenta.
- Que se rompan diseños guardados, bibliotecas exportadas o enlaces de diseño ya existentes.
- Bloquear al usuario: se avisa con claridad, pero la decisión final es suya (como en las apps de referencia).

## Restricciones

- HTML, CSS y JS sin compilación ni frameworks; librerías en `js/vendor/`, nunca de CDN (CSP solo propio sitio).
- Todo el texto de la interfaz en español, con el tono actual.
- Las pruebas existentes (`npm test`, `npm run test:e2e`) siguen pasando; cada función nueva trae pruebas.
- Los datos importados pasan siempre por `sanitize.js`.

## Enfoques considerados

| | Enfoque | Ventajas | Inconvenientes |
|---|---|---|---|
| **A (elegido)** | Seguir con qr-code-styling y modificar el SVG que genera | Menos trabajo; conserva lo probado. La librería ya admite degradados de N paradas, dibuja cada esquina con su propio id (`corners-square-color-{t}-{r}-…`, `corners-dot-color-…`) y cada módulo como elemento suelto dentro de `clip-path-dot-color-…` | El tamaño de módulo solo funciona con estilos de módulos sueltos (Cuadrados, Puntos) |
| B | Motor propio que dibuje la matriz | Control total, tamaño de módulo en todos los estilos | Rehacer 18 formas; riesgo de romper diseños; unas 3 veces el trabajo |

Elegido por el usuario: **A**.

## Diseño

### 1. Compatibilidad iPhone / Android

- **Ubicación**: se quita la opción `geo:` (la cámara del iPhone no la abre). Siempre
  `https://www.google.com/maps/search/?api=1&query=lat,lng`, que abre Google Maps o el navegador en ambos.
  `sanitize` convierte `mode: "geo"` guardado a `"maps"`; el campo «Abrir con» desaparece.
- **Cripto**: el texto de ayuda dice que se abre solo si hay una billetera instalada.
- **Evento**: si no hay hora de fin, se añade `DTEND` una hora después del inicio (algunos lectores lo exigen).
- **Wi-Fi, contacto (vCard 3.0), correo, SMS (`SMSTO:`), llamada, WhatsApp, redes**: ya usan formatos que leen
  los dos sistemas; no cambian.
- **Descarga con aviso**: si la prueba de lectura real (jsQR) falla o lee otro contenido, al pulsar Descargar,
  Copiar, Compartir, Lote u Hoja se muestra un diálogo: «Este código no se pudo leer. Puede que tampoco funcione
  en los teléfonos.» con «Volver al diseño» (por defecto) y «Descargar igual».
- **Comprobaciones nuevas** en «¿Se podrá escanear?» (avisos, no bloqueos):
  - Imagen de fondo: contraste estimado entre los módulos y la imagen ya atenuada (luminancia media y percentil
    10/90 de sus píxeles).
  - Módulos al 60–75 %: «Módulos finos: imprímelo más grande» y el tamaño mínimo de impresión sube en proporción.
  - Degradados: el contraste se mide con **todas** las paradas (ya se hace con c1/c2; pasa a ser con la lista).
  - Colores invertidos: se mantiene el aviso actual.
- **Lista de prueba manual** en `docs/compatibilidad.md`: un código de cada tipo, cámara nativa de iPhone
  (iOS 17+) y de Android (Cámara/Google Lens), con resultado esperado. Se rellena con teléfonos reales antes de publicar.

### 2. Diseño

Todos los campos nuevos tienen valor por defecto que reproduce el aspecto actual, se validan en `sanitize.js`,
viajan en Mis estilos, Biblioteca y el enlace del diseño (salvo imágenes subidas, como hoy), y entran en
deshacer/rehacer.

**Degradados de 2 a 5 colores** (`style.fill` y `style.bg`)
- Modelo: `stops: [{ offset: 0..1, color: "#RRGGBB" }]`, 2–5 paradas, ordenadas por offset. `c1`/`c2` se migran a
  `stops` al sanear (lectura de datos antiguos), y se dejan de usar.
- Control: barra con la vista del degradado y tiradores. Arrastrar mueve una parada; clic en la barra añade una
  (hasta 5); seleccionar un tirador abre el selector de color actual; botón «Quitar» (mínimo 2). Teclado: tiradores
  enfocables, flechas mueven 1 %, Mayús+flechas 10 %, Supr quita. `aria-valuetext` con color y posición.
- Render: se pasa la lista a `colorStops` de la librería y a `gradientDef` del fondo.

**Color por esquina**
- Modelo: `style.eyes.mode: "same" | "custom" | "each"`. `custom` = un color de marco y uno de centro para las tres
  (lo que hoy es `same:false`). `each` = `corners: [{frame, dot} × 3]` en orden superior izq., superior der., inferior izq.
  `same` booleano antiguo se migra.
- UI: control segmentado «Como los módulos / Un color / Cada esquina»; con «Cada esquina», tres filas con miniatura
  de la esquina y sus dos colores.
- Render: tras generar el SVG de la librería, se cambia el relleno de los elementos `corners-square-color-*` y
  `corners-dot-color-*` según su posición (se identifica la esquina por las coordenadas x/y del elemento).

**Imagen de fondo**
- Modelo: `style.bg.image: { src: dataURL, opacity: 0.1..0.7, fit: "cover" }`. Se reduce al subirla a 1600 px de lado
  máximo (como se hace con el logo).
- Se dibuja dentro de la tarjeta (respetando el radio de las esquinas), encima del color/degradado de fondo, con la
  opacidad elegida. Por defecto 0.35.
- UI en Color → Fondo: subsección propia «Imagen de fondo» (no es un modo más del segmentado): zona para subirla,
  deslizador «Intensidad», botón quitar. Funciona encima de Liso, Degradado o Radial; ese color sirve de «velo».
  Con «Sin fondo» la imagen se desactiva con una nota.

**Tamaño de módulo**
- Modelo: `style.dotScale: 0.6..1` (por defecto 1).
- Solo activo con módulos «Cuadrados» o «Puntos»; con otros estilos el control se muestra desactivado con la nota
  «Disponible con Cuadrados y Puntos». Las esquinas no se escalan.
- Render: cada elemento hijo de `clip-path-dot-color-*` se escala desde su centro.

**Logo: recorte, placa y borde**
- Modelo: `logo.shape: "original" | "circle" | "rounded"`, `logo.plate: { on, color, padding: 0..0.3 }`,
  `logo.border: { width: 0..0.1, color }` (proporciones respecto al lado del logo).
- Se compone el logo final en un canvas de 512 px (recorte, placa, borde) y ese PNG es lo que recibe la librería.
  El original se guarda aparte para poder cambiar las opciones sin perder calidad.

**Marcos nuevos y texto**
- Modelo de `frame`: se añaden `text2` (subtítulo, 40 caracteres), `icon` (id de `icons.js` o vacío) y `font`.
- Marcos existentes que aceptan subtítulo e icono: Etiqueta abajo, Etiqueta arriba. Globo acepta icono.
- Marcos nuevos:
  - **Tarjeta Wi-Fi**: tarjeta vertical con título (icono Wi-Fi + texto, por defecto «Wi-Fi gratis»), el código, y debajo
    «Red: …» y «Contraseña: …». Si el contenido es Wi-Fi, esas líneas salen solas del formulario; casilla «Mostrar la
    contraseña en la tarjeta» (activada). Con otro tipo de contenido, usa texto y subtítulo.
  - **Sticker**: contorno redondeado blanco grueso alrededor del código y la etiqueta, con un borde fino de color,
    como una pegatina troquelada.
  - **Tarjeta de mesa**: tarjeta alta con título arriba (p. ej. «Mesa 4» o «Menú»), el código, y subtítulo abajo
    («Escanea para ver la carta»).
- Miniaturas de los marcos: dibujadas con un mini código real (no glifos genéricos).

**Fuente del texto del marco**
- 6 fuentes SIL OFL con caracteres latinos (acentos, ñ): Bricolage Grotesque (actual), Inter, DM Serif Display,
  Space Mono, Caveat, Archivo Black. Subconjunto latino en `fonts/`, en `woff2` (pantalla y SVG) y en `woff`
  (solo para el EPS).
- Se cargan solo cuando se eligen (`FontFace` + `fetch`), y el service worker las guarda para uso sin conexión.
- En el SVG exportado se incrusta solo la fuente usada (como hoy con Bricolage). `font-data.js` deja de cargar
  la fuente en base64 al inicio; se convierte al vuelo cuando se exporta.
- UI: selector con el nombre de cada fuente escrito en esa fuente.

### 3. Exportación

**Unidades**: preferencia global `prefs.unit: "cm" | "mm" | "in"`, usada en el panel de descarga y en la Hoja para imprimir.

**PNG/JPG con ppp**
- Nuevo campo «Resolución»: Pantalla (tamaño en px, como hoy) / 300 ppp / 600 ppp. Con 300/600 el tamaño se pide en
  la unidad física y los px se calculan. Tope 6000 px de lado; por encima, mensaje «Demasiado grande: baja el tamaño o
  los ppp». Si el canvas falla (Safari en iPhone limita el área), mismo mensaje.
- Los ppp se escriben en el archivo: chunk `pHYs` en PNG y densidad JFIF en JPG. WebP no tiene ppp estándar: se
  mantiene solo en modo Pantalla.

**PDF con sangrado**
- Opciones «Sangrado: Sin / 3 mm / 5 mm» y «Marcas de corte». La página mide diseño + 2×sangrado (+ margen para
  marcas). El área de sangrado se rellena con el color exterior del diseño (marco si hay, fondo si no). Con fondo
  transparente y sin marco, el sangrado se desactiva con una nota.

**EPS**
- Nuevo formato en el segmentado. Conversor `js/core/eps.js` que recorre el SVG final y escribe PostScript nivel 3:
  `rect` (con radio), `circle`, `path` (M L H V C S Q T A Z, absolutos y relativos; los arcos se pasan a Bézier),
  transformaciones de los `<svg>` anidados, `clipPath`, degradados lineales y radiales de N paradas (`shfill` con
  función de tramos), imágenes (logo, imagen de fondo) como mapa de bits RGB incrustado ya compuesto sobre el color de
  fondo (PostScript no tiene transparencia), y texto convertido a curvas.
- Texto a curvas con **opentype.js** (MIT, ~170 KB) en `js/vendor/`, cargado solo al exportar EPS; usa las versiones
  `woff` de las fuentes (opentype.js no lee `woff2`).
- Cabecera EPSF-3.0 con `%%BoundingBox` en puntos según el tamaño físico elegido.
- Disponible también en el Lote.

**Lote con columnas**
- Dos modos en el diálogo: «Lista simple» (lo actual) y «CSV con columnas».
- CSV con columnas: la primera fila son encabezados. Se elige el tipo de contenido (por defecto el actual). Cada
  columna se asigna automáticamente si su encabezado coincide con la clave o la etiqueta del campo (sin acentos ni
  mayúsculas); una tabla de asignación permite corregirlo con selectores. Columnas especiales: «Nombre del archivo»,
  «Texto del marco», «Subtítulo del marco».
- Cada fila se valida con `encode.build`; las filas con error se listan (n.º de fila y motivo) y se omiten. Resumen:
  «48 códigos listos, 2 filas con errores».
- Botón «Descargar plantilla CSV» con los encabezados del tipo elegido y una fila de ejemplo.
- Formatos del lote: PNG, SVG y EPS.

## Verificación

- Pruebas unitarias (Node): migración y saneado de los campos nuevos; `stops`; escritura de `pHYs`/JFIF;
  conversor de rutas SVG→PostScript; asignación de columnas y validación de filas del CSV; `DTEND` por defecto;
  eliminación de `geo:`.
- E2E (Chrome): cada opción nueva se aplica y el código **sigue leyéndose con jsQR**; los 8 estilos listos siguen
  leyéndose; diálogo de «Descargar igual» aparece con un diseño ilegible; PNG descargado tiene los ppp correctos.
- EPS: en GitHub Actions se instala Ghostscript, se convierte el EPS a PNG y se lee con jsQR.
- Manual: `docs/compatibilidad.md` con teléfonos reales.

## Lo que queda a criterio de quien lo construye

- Nombres internos, reparto en archivos (p. ej. `js/core/eps.js`, `js/core/pngdpi.js`, `js/gradient-editor.js`).
- Diseño visual exacto de los marcos nuevos dentro del estilo actual.
- Orden de implementación, siempre que la compatibilidad (sección 1) vaya primero y el EPS al final.
