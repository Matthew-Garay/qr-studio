# QR Studio

**[Probar en línea](https://matthew-garay.github.io/qr-studio/)**

![QR Studio: formulario de contenido a la izquierda, el código sobre la mesa de trabajo al centro y las opciones de diseño a la derecha](docs/captura.png)

Generador de códigos QR personalizados que funciona por completo en el navegador.
Nada de lo que escribes sale de tu equipo, no necesita cuenta y, una vez cargado, funciona sin conexión.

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

### Más
- **Biblioteca**: guarda tus códigos con miniatura, búscalos, ábrelos, duplícalos, renómbralos y
  expórtalos o impórtalos en JSON.
- **Lote**: crea cientos de códigos con el mismo diseño desde una lista o un CSV y descárgalos en un ZIP.
- **Deshacer y rehacer** cualquier cambio.
- Tema claro y oscuro, diseño adaptado a móvil, navegación por teclado e instalable como app.

### Atajos
| Teclas | Acción |
|--------|--------|
| `Ctrl` `Z` / `Ctrl` `Y` | Deshacer / rehacer |
| `Ctrl` `S` | Guardar en la biblioteca |
| `Ctrl` `D` | Descargar |
| `Ctrl` `V` | Pegar una imagen como logo |
| `?` | Ayuda |

## Uso

Abre `index.html` con doble clic o sirve la carpeta:

```bash
npm start        # http://localhost:5173
```

No hay que instalar ni compilar nada. En GitHub Pages se instala como app y funciona sin conexión.

## Pruebas

```bash
npm test
```

Prueban la codificación de los 12 tipos, las comprobaciones de legibilidad, el ZIP y la lectura de CSV.

## Estructura

```
index.html            Estructura de la interfaz
css/style.css         Estilos (tema claro y oscuro)
js/app.js             Estado, deshacer, formularios, exportar, biblioteca y lote
js/render.js          Compone el código, el fondo y el marco en un SVG; rasteriza y prueba la lectura
js/core/encode.js     Convierte cada formulario en el texto del QR (probado en Node)
js/core/checks.js     Comprobaciones de legibilidad
js/core/zip.js        ZIP sin dependencias
js/core/batch.js      Lectura de listas y CSV
js/icons.js           Iconos
sw.js                 Funcionamiento sin conexión
```

## Tecnologías
- [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) 1.9.2: dibujo del código.
- [jsQR](https://github.com/cozmo/jsQR) 1.4.0: prueba de lectura.
- [jsPDF](https://github.com/parallax/jsPDF): exportación a PDF.
- [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) (SIL OFL 1.1), incluida en el proyecto.
- HTML, CSS y JavaScript sin frameworks ni compilación.

## Licencia
MIT. Consulta [LICENSE](LICENSE).
