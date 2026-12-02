# QR Studio

**[Probar en línea](https://matthew-garay.github.io/qr-studio/)**

![QR Studio: formulario de contenido a la izquierda, el código sobre la mesa de trabajo al centro y las opciones de diseño a la derecha](docs/captura.png)

Generador de códigos QR personalizados que funciona por completo en el navegador.
Nada de lo que escribes sale de tu equipo, no necesita cuenta y, una vez cargado, funciona sin conexión.
Los códigos son estáticos y usan formatos que leen las cámaras de iPhone y Android sin instalar nada
(lista de comprobación con teléfonos reales en [docs/compatibilidad.md](docs/compatibilidad.md)).

## Qué puedes hacer

### 12 tipos de contenido
| Tipo | Qué hace al escanearlo |
|------|------------------------|
| Enlace | Abre una página web (añade `https://` si falta) |
| Texto | Muestra un texto (acentos, ñ y emojis incluidos) |
| Wi-Fi | Conecta a la red sin escribir la contraseña. Admite WPA/WPA2/WPA3, WEP, redes abiertas y ocultas |
| Contacto | Guarda una vCard: nombre, empresa, puesto, teléfonos, correo, web, dirección y nota |
| Correo | Abre un correo con destinatario, asunto y mensaje |
| SMS | Prepara un mensaje de texto |
| Llamada | Marca un número |
| WhatsApp | Abre un chat con un mensaje inicial |
| Ubicación | Abre un punto en Google Maps, en iPhone y en Android. Puedes pegar un enlace de Maps y saca las coordenadas |
| Evento | Agrega una cita al calendario, con hora o de todo el día (sin hora de fin, dura una hora) |
| Redes | Lleva a un perfil de Instagram, Facebook, X, TikTok, YouTube, LinkedIn, Telegram, GitHub o Threads |
| Cripto | Pide un pago en Bitcoin o Litecoin (con cantidad) o comparte una dirección de Ethereum. Se abre si el teléfono tiene una billetera instalada |

Cada formulario valida lo que escribes y te dice qué falta. Los caracteres especiales se escapan
según cada formato: una contraseña Wi-Fi con `;` o `:` funciona.

### Diseño
- **8 estilos listos** para empezar con un clic.
- **Forma**: 6 tipos de módulo, 6 marcos y 6 centros para las esquinas, y silueta cuadrada o circular.
  Con Cuadrados y Puntos, tamaño de módulo del 60 al 100 % (los patrones que usan las cámaras para orientarse quedan enteros).
- **Color**: liso, degradado lineal con ángulo o radial de 2 a 5 colores con paradas que se arrastran
  (también con el teclado), tanto en los módulos como en el fondo. Las esquinas pueden ir como los módulos,
  con un color propio o con un color distinto en cada una. Fondo transparente, esquinas redondeadas y 8 combinaciones probadas.
- **Imagen de fondo** detrás del código, con intensidad del 10 al 70 % y aviso si resta contraste.
- **Selector de color propio**: área de saturación y brillo, barra de tono, campos HEX, RGB y HSL,
  cuentagotas (Chrome y Edge), colores recientes, básicos y el contraste en vivo con el fondo.
  En el campo de cada color también puedes pegar `#1E3A8A`, `rgb(30, 58, 138)`, `30 58 138` o `hsl(224 64% 33%)`.
- **Logo**: sube una imagen (o arrástrala o pégala con Ctrl+V) o elige uno de los 14 iconos incluidos.
  Puedes ajustar el tamaño y la separación, despejar los módulos que quedan detrás, recortarlo en círculo
  o con esquinas redondeadas, y ponerle placa de fondo y borde.
- **Marco y texto**: 9 marcos (borde, etiqueta arriba o abajo, globo, visor, tarjeta Wi-Fi, sticker y tarjeta de mesa),
  con subtítulo, icono junto al texto, 6 fuentes y colores a elegir. La tarjeta Wi-Fi muestra la red y, si quieres, la contraseña.
- **Ajustes técnicos**: nivel de corrección de errores (L, M, Q, H) y margen libre.

### ¿Se podrá escanear?
Mientras diseñas, el código se lee con un lector real (jsQR) y se comprueba que el contenido coincida.
Además revisa el contraste (con todos los colores del degradado y con la imagen de fondo), si el logo es demasiado
grande para la corrección elegida, el margen, la densidad y los módulos finos, y te dice el tamaño mínimo de impresión.
Cada aviso trae un botón para corregirlo. Si el código no se puede leer, antes de descargarlo te lo pregunta.

### Descargar y compartir
- **PNG, JPG y WebP** de 256 a 4096 px, o PNG y JPG a 300 o 600 ppp del tamaño físico que pidas,
  con la resolución guardada en el archivo.
- **SVG** vectorial, con la fuente del marco incrustada para que se vea igual en cualquier equipo.
- **PDF** del ancho que pidas, a 300 ppp, con sangrado de 3 o 5 mm y marcas de corte opcionales.
- **EPS** vectorial para imprenta, con el texto convertido en curvas.
- Medidas en centímetros, milímetros o pulgadas.
- Copiar la imagen al portapapeles y compartirla desde el móvil.

### Leer un código
Sube una foto o una captura, o usa la cámara. QR Studio reconoce el tipo (Wi-Fi, contacto, evento…),
rellena el formulario y puedes rediseñarlo en el estudio.

### Hoja para imprimir
Un PDF A4 o Carta con todas las copias que quepan del tamaño que elijas, con marcas de corte.
Ideal para etiquetas, mesas de un restaurante o tarjetas.

### Más
- **Mis estilos**: guarda tu diseño como estilo propio y aplícalo a cualquier código con un clic.
- **Colores de tu logo**: al subir un logo, propone sus colores para los módulos.
- **Enlace del diseño**: copia un enlace que abre el estudio con tu diseño ya configurado.
  Va en el fragmento `#` de la URL, así que nunca llega a ningún servidor.
- **Biblioteca**: guarda tus códigos con miniatura, búscalos, ábrelos, duplícalos, renómbralos y
  expórtalos o impórtalos en JSON.
- **Lote**: crea cientos de códigos con el mismo diseño y descárgalos en un ZIP (PNG, SVG o EPS).
  Desde una lista simple o desde un CSV con columnas que rellenan los campos de cualquier tipo (Wi-Fi, contacto…),
  el nombre del archivo y el texto del marco. Las filas con errores se listan y se omiten; hay plantilla CSV para cada tipo.
- **Deshacer y rehacer** cualquier cambio.
- Tema claro y oscuro, diseño adaptado a móvil, navegación por teclado e instalable como app.

### Atajos
| Teclas | Acción |
|--------|--------|
| `Ctrl` `Z` / `Ctrl` `Y` | Deshacer / rehacer |
| `Ctrl` `S` | Guardar en la biblioteca |
| `Ctrl` `D` | Descargar |
| `Ctrl` `P` | Hoja para imprimir |
| `Ctrl` `V` | Pegar una imagen como logo |
| `?` | Ayuda |

## Instalar como app
En Chrome, Edge o Android aparece **Instalar app** (en el móvil, dentro del menú ⋯). Una vez instalada:
- Funciona sin conexión.
- Mantén pulsado el icono para ir directo a **Leer QR**, **Wi-Fi** o **Lote**.
- En Android, desde cualquier app pulsa **Compartir → QR Studio** y se crea el código con ese enlace o texto.

## Uso

Abre `index.html` con doble clic o sirve la carpeta:

```bash
npm start        # http://localhost:5173
```

No hay que instalar ni compilar nada. En GitHub Pages se instala como app y funciona sin conexión.

## Publicarlo

Es un sitio estático: no necesita servidor, base de datos ni compilación.

| Dónde | Cómo |
|-------|------|
| **GitHub Pages** | Settings → Pages → rama `main`, carpeta `/`. Es donde vive la demo. |
| **Netlify** | Importa el repositorio. `netlify.toml` ya trae las cabeceras de seguridad y caché, y ejecuta las pruebas antes de publicar. |
| **Vercel** | Importa el repositorio. `vercel.json` ya trae las cabeceras. |
| **Cualquier hosting** | Sube la carpeta tal cual (sin `node_modules` ni `tests`). |

Si lo publicas en otra dirección, cambia `https://matthew-garay.github.io/qr-studio/` en `index.html`
(etiquetas `canonical`, `og:` y `twitter:`), `robots.txt`, `sitemap.xml` y `js/extras.js` (`PUBLIC_URL`).

Incluye lo necesario para que se encuentre y se comparta bien: título y descripción para buscadores,
vista previa al compartir el enlace (`icons/og-image.png`), datos estructurados, `robots.txt`, `sitemap.xml`,
página 404 propia, iconos para Android e iPhone y una política de seguridad de contenido que solo permite
scripts del propio sitio.

## Pruebas

```bash
npm test            # pruebas unitarias (Node)
npm run test:e2e    # pruebas en Chrome: tamaños de pantalla, lectura de los 12 tipos, estilos y marcos,
                    # degradados, esquinas, imagen de fondo, logo, fuentes, ppp, sangrado, EPS, lote,
                    # sin conexión, enlaces de entrada y seguridad
```

Las dos se ejecutan solas en GitHub en cada push (`.github/workflows/pruebas.yml`).
Para las de Chrome hace falta `npm install` y tener Chrome; si no está en la ruta habitual, indica `CHROME_PATH`.
Los EPS se validan con Ghostscript si está instalado (en GitHub siempre); si no, con un intérprete de prueba.

146 pruebas unitarias: codificación y lectura de los 12 tipos, legibilidad, migración y limpieza de diseños, degradados,
esquinas, imagen de fondo, unidades y ppp, sangrado, conversión a EPS, hoja de impresión, enlaces, colores del logo, ZIP y CSV.

## Estructura

```
index.html            Estructura de la interfaz
css/style.css         Estilos (tema claro y oscuro)
js/app.js             Estado, deshacer, formularios, exportar, biblioteca y lote
js/extras.js          Leer códigos, hoja para imprimir, mis estilos, colores del logo, enlaces e instalación
js/colorpicker.js     Selector de color
js/boot.js            Arranque: tema, política de seguridad y manifiesto
js/render.js          Compone el código, el fondo y el marco en un SVG; rasteriza y prueba la lectura
js/core/encode.js     Convierte cada formulario en el texto del QR (probado en Node)
js/core/checks.js     Comprobaciones de legibilidad
js/core/zip.js        ZIP sin dependencias
js/core/batch.js      Lectura de listas y CSV
js/core/parse.js      Reconoce el tipo de un código leído
js/core/sheet.js      Reparto de copias en la hoja
js/core/share.js      Enlace del diseño
js/core/palette.js    Colores principales de una imagen
js/core/sanitize.js   Limpieza de diseños importados
js/core/color.js      Conversión HEX, RGB, HSV y HSL
js/core/defaults.js   Documento, preferencias y estilos listos predeterminados
js/core/stops.js      Paradas de degradado
js/core/corners.js    Esquinas y patrones de alineación
js/core/imagestats.js Luminancia de la imagen de fondo
js/core/framelines.js Textos de la tarjeta Wi-Fi
js/core/units.js      cm, mm y pulgadas
js/core/dpi.js        ppp dentro de PNG y JPG
js/core/bleed.js      Sangrado y marcas de corte
js/core/eps.js        Conversión del SVG a EPS
js/gradient-editor.js Editor de degradados
js/logo.js            Logo con recorte, placa y borde
js/fonts.js           Fuentes del marco
js/icons.js           Iconos
sw.js                 Funcionamiento sin conexión
```

## Tecnologías
- [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) 1.9.2: dibujo del código.
- [jsQR](https://github.com/cozmo/jsQR) 1.4.0: prueba de lectura.
- [jsPDF](https://github.com/parallax/jsPDF): exportación a PDF.
- [opentype.js](https://github.com/opentypejs/opentype.js) 1.3.4 (MIT): convierte el texto del marco en curvas al exportar EPS. Solo se descarga al usar EPS.
- Fuentes del marco (SIL OFL 1.1, incluidas en `fonts/` con su licencia): [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), [Inter](https://fonts.google.com/specimen/Inter), [DM Serif Display](https://fonts.google.com/specimen/DM+Serif+Display), [Space Mono](https://fonts.google.com/specimen/Space+Mono), [Caveat](https://fonts.google.com/specimen/Caveat) y [Archivo Black](https://fonts.google.com/specimen/Archivo+Black).
- HTML, CSS y JavaScript sin frameworks ni compilación.

## Licencia
MIT. Consulta [LICENSE](LICENSE).
