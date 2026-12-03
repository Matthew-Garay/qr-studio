# QR Studio

**[Probar en línea](https://matthew-garay.github.io/qr-studio/)**

![QR Studio: formulario de contenido a la izquierda, el código sobre la mesa de trabajo al centro y las opciones de diseño a la derecha](docs/captura.png)

Generador de códigos QR personalizados que funciona por completo en el navegador.
Nada de lo que escribes sale de tu equipo, no necesita cuenta y, una vez cargado, funciona sin conexión.

## Qué puedes hacer

### 12 tipos de contenido

| Tipo | Qué hace al escanearlo |
|------|------------------------|
| Enlace | Abre una página web (añade `https://` si falta). Puedes agregar parámetros UTM para medir las visitas |
| Texto | Muestra un texto (acentos, ñ y emojis incluidos) |
| Wi-Fi | Conecta a la red sin escribir la contraseña. Admite WPA/WPA2/WPA3, WEP, redes abiertas y ocultas |
| Contacto | Guarda una vCard: nombre, empresa, puesto, teléfonos, correo, web, dirección y nota |
| Correo | Abre un correo con destinatario, asunto y mensaje |
| SMS | Prepara un mensaje de texto |
| Llamada | Marca un número |
| WhatsApp | Abre un chat con un mensaje inicial |
| Ubicación | Abre un punto en Google Maps o en la app de mapas. Puedes pegar un enlace de Maps y saca las coordenadas |
| Evento | Agrega una cita al calendario, con hora o de todo el día |
| Redes | Lleva a un perfil de Instagram, Facebook, X, TikTok, YouTube, LinkedIn, Telegram, GitHub o Threads |
| Cripto | Pide un pago en Bitcoin o Litecoin (con cantidad) o comparte una dirección de Ethereum |

Cada formulario valida lo que escribes y te dice qué falta. Los caracteres especiales se escapan
según cada formato: una contraseña Wi-Fi con `;` o `:` funciona.

### Diseño

- **8 estilos listos** para empezar con un clic.
- **Forma**: 6 tipos de módulo, 6 marcos y 6 centros para las esquinas, y silueta cuadrada o circular.
- **Color**: liso, degradado lineal con ángulo o radial, tanto en los módulos como en el fondo.
  Color propio para las esquinas, fondo transparente, esquinas redondeadas y 8 combinaciones probadas.
- **Selector de color propio**: área de saturación y brillo, barra de tono, campos HEX, RGB y HSL,
  cuentagotas (Chrome y Edge), colores recientes, básicos y el contraste en vivo con el fondo.
  En el campo de cada color también puedes pegar `#1E3A8A`, `rgb(30, 58, 138)`, `30 58 138` o `hsl(224 64% 33%)`.
- **Logo**: sube una imagen (o arrástrala o pégala con Ctrl+V) o elige uno de los 14 iconos incluidos.
  Puedes ajustar el tamaño y la separación, y despejar los módulos que quedan detrás.
- **Marco y texto**: borde, etiqueta arriba o abajo, globo o visor, con texto y colores a elegir.
- **Ajustes técnicos**: nivel de corrección de errores (L, M, Q, H) y margen libre.

### ¿Se podrá escanear?

Mientras diseñas, el código se lee con un lector real (jsQR) y se comprueba que el contenido coincida.
Además revisa el contraste, si el logo es demasiado grande para la corrección elegida, el margen y la densidad,
y te dice el tamaño mínimo de impresión. Cada aviso trae un botón para corregirlo.

### Descargar y compartir

- **PNG, JPG y WebP** de 256 a 4096 px.
- **SVG** vectorial, con la fuente del marco incrustada para que se vea igual en cualquier equipo.
- **PDF** del ancho que pidas en centímetros, a 300 ppp.
- Copiar la imagen al portapapeles y compartirla desde el móvil.

### Leer un código

Sube una foto o una captura, o usa la cámara. QR Studio reconoce el tipo (Wi-Fi, contacto, evento…),
rellena el formulario y puedes rediseñarlo en el estudio.

### Hoja para imprimir

Un PDF A4 o Carta con todas las copias que quepan del tamaño que elijas, con marcas de corte.
Ideal para etiquetas, mesas de un restaurante o tarjetas. Hay plantillas de tamaño listas: etiqueta de 2 cm, tarjeta de 3 cm, mesa de 5 cm y cartel de 10 cm.

### Más

- **Mis estilos**: guarda tu diseño como estilo propio y aplícalo a cualquier código con un clic.
- **Colores de tu logo**: al subir un logo, propone sus colores para los módulos.
- **Enlace del diseño**: copia un enlace que abre el estudio con tu diseño ya configurado.
  Va en el fragmento `#` de la URL, así que nunca llega a ningún servidor.
- **Biblioteca**: guarda tus códigos con miniatura, búscalos, ábrelos, duplícalos, renómbralos y
  expórtalos o impórtalos en JSON.
- **Lote**: crea hasta 500 códigos con el mismo diseño desde una lista, un CSV o celdas pegadas desde Excel o Google Sheets, y descárgalos en un ZIP.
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

## Idioma

Pulsa la bandera en la barra (en el móvil, dentro del menú ⋯) para cambiar entre español e inglés. La elección queda guardada en el navegador.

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
npm run test:e2e    # pruebas en Chrome: 10 tamaños de pantalla, lectura de los 12 tipos,
                    # selector de color, descargas, enlaces de entrada y seguridad
```

Las dos se ejecutan solas en GitHub en cada push (`.github/workflows/pruebas.yml`).
Para las de Chrome hace falta `npm install` y tener Chrome; si no está en la ruta habitual, indica `CHROME_PATH`.

80 pruebas unitarias: codificación y lectura de los 12 tipos, parámetros UTM, legibilidad, limpieza de archivos importados, hoja de impresión, enlaces, colores del logo, ZIP, CSV y pegado desde hojas de cálculo.

## Estructura

```text
index.html              Interfaz
css/style.css           Estilos (tema claro y oscuro)
js/app.js               Estado, deshacer, formularios, exportar, biblioteca y lote
js/extras.js            Leer códigos, hoja para imprimir, mis estilos, colores del logo, enlaces e instalación
js/colorpicker.js       Selector de color
js/boot.js              Arranque: tema, política de seguridad y manifiesto
js/render.js            Compone el código, el fondo y el marco en un SVG; rasteriza y prueba la lectura
js/icons.js             Iconos de la interfaz y los 14 logos incluidos
js/font-data.js         Fuente de los marcos incrustada (generada desde fonts/)
js/core/encode.js       Convierte cada formulario en el texto del QR (probado en Node)
js/core/checks.js       Comprobaciones de legibilidad
js/core/color.js        Conversión HEX, RGB, HSV y HSL
js/core/zip.js          ZIP sin dependencias
js/core/batch.js        Lectura de listas y CSV
js/core/parse.js        Reconoce el tipo de un código leído
js/core/sheet.js        Reparto de copias en la hoja
js/core/share.js        Enlace del diseño
js/core/palette.js      Colores principales de una imagen
js/core/sanitize.js     Limpieza de diseños importados
js/vendor/              Librerías de terceros (ver Licencia)
sw.js                   Service worker: funcionamiento sin conexión
manifest.webmanifest    Datos para instalar la app
fonts/ icons/          Fuente, iconos y capturas
docs/                   Arquitectura, decisiones de diseño (ADR) y solución de problemas
CHANGELOG.md            Historial de versiones
CONTRIBUTING.md         Cómo contribuir
SECURITY.md             Cómo reportar vulnerabilidades
tests/                  Pruebas unitarias (Node) y pruebas en Chrome
netlify.toml, vercel.json   Cabeceras de seguridad y caché
```

## Documentación

- [Arquitectura](docs/architecture.md): cómo están organizados los módulos, el flujo de datos y las pruebas.
- [Decisiones de diseño](docs/adr/): por qué no hay servidor, por qué las librerías van incluidas y cómo funciona la interfaz en dos idiomas.
- [Solución de problemas](docs/troubleshooting.md): códigos que no se leen, cámara, biblioteca llena y más.
- [Cómo contribuir](CONTRIBUTING.md) y [historial de cambios](CHANGELOG.md).

## Tecnologías

- [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) 1.9.2: dibujo del código.
- [jsQR](https://github.com/cozmo/jsQR) 1.4.0: prueba de lectura.
- [jsPDF](https://github.com/parallax/jsPDF): exportación a PDF.
- [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) (SIL OFL 1.1), incluida en el proyecto.
- HTML, CSS y JavaScript sin frameworks ni compilación.

## Licencia

Código bajo la [licencia MIT](LICENSE).

Componentes de terceros incluidos en el proyecto:

- qr-code-styling: MIT
- jsPDF: MIT
- jsQR: Apache-2.0
- Bricolage Grotesque: SIL Open Font License 1.1
