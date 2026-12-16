<div align="center">

<img src="icons/icon-192.png" alt="Logo de QR Studio" width="96" height="96">

# QR Studio

<h3>Genera códigos QR personalizados, compruébalos y descárgalos. Todo en tu navegador.</h3>

<p>
  <img src="https://img.shields.io/badge/versi%C3%B3n-2.4.0-2B3BD6?style=for-the-badge" alt="Versión 2.4.0">
  <img src="https://img.shields.io/badge/licencia-MIT-17212B?style=for-the-badge" alt="Licencia MIT">
  <img src="https://img.shields.io/badge/pruebas-95%20unitarias-2E7D32?style=for-the-badge" alt="95 pruebas unitarias">
  <img src="https://img.shields.io/badge/idiomas-16-6A1B9A?style=for-the-badge" alt="Dieciséis idiomas">
  <img src="https://img.shields.io/badge/sin%20servidor-sin%20cuentas-455A64?style=for-the-badge" alt="Sin servidor ni cuentas">
  <a href="https://github.com/Matthew-Garay/qr-studio/actions/workflows/pruebas.yml"><img src="https://github.com/Matthew-Garay/qr-studio/actions/workflows/pruebas.yml/badge.svg" alt="Estado de las pruebas"></a>
  <a href="https://github.com/Matthew-Garay/qr-studio/tags"><img src="https://img.shields.io/github/v/tag/Matthew-Garay/qr-studio?style=for-the-badge&label=%C3%BAltima%20etiqueta&color=17212B" alt="Última etiqueta"></a>
</p>

<p>
  <a href="https://matthew-garay.github.io/qr-studio/"><img src="https://img.shields.io/badge/%E2%96%B6%EF%B8%8F%20Probar%20en%20l%C3%ADnea-2B3BD6?style=for-the-badge" alt="Probar en línea"></a>
  <a href="#cómo-empezar"><img src="https://img.shields.io/badge/instalar-17212B?style=for-the-badge" alt="Instalar"></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/novedades-17212B?style=for-the-badge" alt="Novedades"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contribuir-17212B?style=for-the-badge" alt="Contribuir"></a>
  <a href="SECURITY.md"><img src="https://img.shields.io/badge/seguridad-17212B?style=for-the-badge" alt="Seguridad"></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/English-17212B?style=for-the-badge" alt="English version"></a>
</p>

</div>

<p align="center">
  <img src="docs/img/escritorio-claro.png" alt="QR Studio en escritorio, tema claro: formulario a la izquierda, código al centro y diseño a la derecha" width="900">
</p>

---

<div align="center">

**[Funciones](#funciones)** · **[Capturas](#capturas)** · **[Cómo empezar](#cómo-empezar)** · **[Arquitectura](#arquitectura)** · **[Pruebas](#pruebas)** · **[Estructura](#estructura-del-proyecto)** · **[Preguntas frecuentes](#preguntas-frecuentes)**

</div>

---

## ✨ Por qué QR Studio

<table>
<tr>
<td align="center" width="33%">
<h3>🔒 Privado</h3>
Lo que escribes se procesa en tu navegador. Sin cuentas, sin analíticas y sin servidor propio.
</td>
<td align="center" width="33%">
<h3>✅ Comprobado</h3>
Cada diseño se prueba con un lector real y avisa si el logo, el contraste o el margen pueden impedir la lectura.
</td>
<td align="center" width="33%">
<h3>🎨 Personalizable</h3>
Formas, degradados, logos, marcos, textos y un selector de color profesional.
</td>
</tr>
<tr>
<td align="center" width="33%">
<h3>🖨️ Listo para imprimir</h3>
PNG, JPG, WebP, SVG y PDF en centímetros, y hojas con marcas de corte.
</td>
<td align="center" width="33%">
<h3>📴 Sin conexión</h3>
Se instala como app y funciona sin internet.
</td>
<td align="center" width="33%">
<h3>🌐 Dieciséis idiomas</h3>
Los de Office y los más hablados del mundo, con árabe y urdu de derecha a izquierda. Sin frameworks ni compilación.
</td>
</tr>
</table>

## Demo

<p align="center">
  <img src="docs/img/demo.gif" alt="Demostración: se generan códigos, se cambia el estilo y se cambia el idioma, incluido el árabe, que se muestra de derecha a izquierda" width="100%">
</p>

---

## Capturas

<table>
<tr>
<td align="center" width="50%">
<img src="docs/img/escritorio-claro.png" alt="Tema claro en escritorio" width="100%"><br>
<sub><b>Escritorio, tema claro</b></sub>
</td>
<td align="center" width="50%">
<img src="docs/img/escritorio-oscuro.png" alt="Tema oscuro en escritorio" width="100%"><br>
<sub><b>Escritorio, tema oscuro</b></sub>
</td>
</tr>
<tr>
<td align="center" width="50%">
<img src="docs/img/escritorio-frances.png" alt="Interfaz en francés" width="100%"><br>
<sub><b>Interfaz en francés (FR)</b></sub>
</td>
<td align="center" width="50%">
<img src="docs/img/movil.png" alt="QR Studio en el teléfono" width="60%"><br>
<sub><b>Teléfono</b></sub>
</td>
</tr>
</table>

## Funciones

### 12 tipos de contenido

| Tipo | Qué hace al escanearlo |
| --- | --- |
| Enlace | Abre una página web (añade `https://` si falta). Admite parámetros UTM para medir las visitas |
| Texto | Muestra un texto, con acentos, ñ y emojis |
| Wi-Fi | Conecta a la red sin escribir la contraseña. WPA/WPA2/WPA3, WEP, redes abiertas y ocultas |
| Contacto | Guarda una vCard: nombre, empresa, puesto, teléfonos, correo, web, dirección y nota |
| Correo | Abre un correo con destinatario, asunto y mensaje |
| SMS | Prepara un mensaje de texto |
| Llamada | Marca un número |
| WhatsApp | Abre un chat con un mensaje inicial |
| Ubicación | Abre un punto en Google Maps, en iPhone y en Android. Acepta un enlace de Maps y extrae las coordenadas |
| Evento | Agrega una cita al calendario, con hora o de todo el día (sin hora de fin, dura una hora) |
| Redes | Lleva a un perfil de Instagram, Facebook, X, TikTok, YouTube, LinkedIn, Telegram, GitHub o Threads |
| Cripto | Pide un pago en Bitcoin o Litecoin (con cantidad) o comparte una dirección de Ethereum. Se abre si el teléfono tiene una billetera instalada |

Cada formulario valida lo que escribes y te dice qué falta. Los caracteres especiales se escapan según el formato: una contraseña Wi-Fi con `;` o `:` funciona.

### Diseño

| Área | Opciones |
| --- | --- |
| Estilos | 8 estilos listos para empezar con un clic |
| Forma | 6 tipos de módulo, 6 marcos y 6 centros para las esquinas; silueta cuadrada o circular. Con Cuadrados y Puntos, tamaño de módulo del 60 al 100 % |
| Color | Liso, degradado lineal (con ángulo) o radial de 2 a 5 colores con paradas que se arrastran, en módulos y fondo. Color propio para las esquinas (o uno por esquina) y fondo transparente |
| Imagen de fondo | Detrás del código, con intensidad del 10 al 70 % y aviso si resta contraste |
| Selector de color | Saturación y brillo, tono, HEX, RGB, HSL, cuentagotas (Chrome y Edge), recientes y contraste en vivo |
| Logo | Sube una imagen (arrástrala o pégala con `Ctrl` `V`) o elige uno de los 14 iconos incluidos. Ajusta tamaño, separación, recorte, placa y borde, y despeja los módulos detrás |
| Marco y texto | Borde, etiqueta arriba o abajo, globo, visor, tarjeta Wi-Fi, sticker o tarjeta de mesa, con texto, subtítulo, icono, seis fuentes y colores a elegir |
| Ajustes técnicos | Corrección de errores (L, M, Q, H) y margen libre |

En el campo de cada color también puedes pegar `#1E3A8A`, `rgb(30, 58, 138)`, `30 58 138` o `hsl(224 64% 33%)`.

### ¿Se podrá escanear?

Mientras diseñas, el código se lee con jsQR y se comprueba que el contenido coincida. Además:

- Revisa el contraste entre módulos y fondo.
- Avisa si el logo es demasiado grande para el nivel de corrección elegido.
- Comprueba el margen y la densidad del código.
- Indica el tamaño mínimo de impresión.

Cada aviso trae un botón para corregirlo.

### Descargar y compartir

- **PNG, JPG y WebP** de 256 a 4096 px, o a un tamaño físico en cm, mm o pulgadas con los ppp guardados en el archivo.
- **SVG** vectorial, con la fuente del marco incrustada para que se vea igual en cualquier equipo.
- **PDF** del ancho que indiques, a 300 ppp, con sangrado y marcas de corte opcionales.
- **EPS** vectorial para imprenta, con el texto convertido en curvas.
- Copiar la imagen al portapapeles o compartirla desde el móvil.

### Leer un código

Sube una foto o una captura, o usa la cámara. QR Studio reconoce el tipo (Wi-Fi, contacto, evento…), rellena el formulario y puedes rediseñarlo en el estudio.

### Hoja para imprimir

Un PDF A4 o Carta con todas las copias que quepan del tamaño elegido, con marcas de corte. Plantillas listas:

| Plantilla | Tamaño |
| --- | --- |
| Etiqueta | 2 cm |
| Tarjeta | 3 cm |
| Mesa | 5 cm |
| Cartel | 10 cm |

### Más

- **Mis estilos**: guarda tu diseño y aplícalo a cualquier código con un clic.
- **Colores de tu logo**: al subir un logo, propone sus colores para los módulos.
- **Enlace del diseño**: copia un enlace que abre el estudio con tu diseño configurado. Va en el fragmento `#` de la URL, así que nunca llega a un servidor.
- **Biblioteca**: guarda tus códigos con miniatura, búscalos, ábrelos, duplícalos, renómbralos y expórtalos o impórtalos en JSON.
- **Lote**: crea hasta 500 códigos con el mismo diseño desde una lista, celdas pegadas desde Excel o Google Sheets, o un CSV con columnas que rellenan los campos de cualquier tipo, el nombre del archivo y el texto del marco. Las filas con errores se listan y se omiten; hay plantilla CSV para cada tipo. Se descargan en un ZIP (PNG, SVG o EPS).
- **Deshacer y rehacer** cualquier cambio.
- Tema claro y oscuro, diseño adaptado a móvil, navegación por teclado e **interfaz en español, inglés, francés o alemán**.

<details>
<summary><b>⌨️ Atajos de teclado</b></summary>

| Teclas | Acción |
| --- | --- |
| `Ctrl` `Z` / `Ctrl` `Y` | Deshacer / rehacer |
| `Ctrl` `S` | Guardar en la biblioteca |
| `Ctrl` `D` | Descargar |
| `Ctrl` `P` | Hoja para imprimir |
| `Ctrl` `V` | Pegar una imagen como logo |
| `?` | Ayuda |

</details>

## Arquitectura

Todo ocurre en el navegador. No hay servidor: la página es estática y el código se genera, se lee y se exporta en el propio equipo.

```mermaid
flowchart LR
  F["Formulario<br/>12 tipos"] --> E["core/encode.js<br/>texto del código"]
  E --> R["render.js<br/>SVG con qr-code-styling"]
  R --> P["Vista previa"]
  R --> C["core/checks.js<br/>contraste, logo, margen"]
  P --> J["jsQR<br/>lectura de prueba"]
  R --> X["PNG · JPG · WebP · SVG · PDF · ZIP"]
  I["i18n.js<br/>10 idiomas"] -.-> F
  I -.-> C
```

| Capa | Qué hace | Dónde está |
| --- | --- | --- |
| Lógica | Convierte formularios en texto QR, valida y calcula avisos. Sin interfaz, probada en Node | `js/core/` |
| Dibujo | Compone el código, el marco y el logo en un SVG y lo exporta | `js/render.js` |
| Interfaz | Estado, deshacer, formularios, biblioteca y lote | `js/app.js`, `js/extras.js` |
| Idiomas | Diccionarios EN, FR y DE; el español es la clave | `js/i18n.js`, `js/i18n/` |
| Sin conexión | Caché del service worker y manifiesto de app | `sw.js`, `manifest.webmanifest` |

Más detalle en [Arquitectura](docs/architecture.md) y [decisiones de diseño](docs/adr/).

## Cómo empezar

### Opción 1: usar la versión en línea (recomendada)

Abre **[matthew-garay.github.io/qr-studio](https://matthew-garay.github.io/qr-studio/)** en Chrome, Edge, Firefox o Safari.

> Para instalarla como app: en Chrome o Edge, pulsa **Instalar app** en la barra de direcciones; en Android, usa el menú ⋯ del navegador. Una vez instalada, funciona sin conexión.

### Opción 2: abrirla en tu equipo

1. Descarga el repositorio: **Code → Download ZIP** y extráelo. (O ejecuta `git clone https://github.com/Matthew-Garay/qr-studio.git`.)
2. Abre `index.html` con doble clic.

Para servirla con un servidor local:

```bash
npm start        # http://localhost:5173
```

No hay que instalar ni compilar nada para usarla.

## 🌐 Idiomas

Pulsa la bandera de la barra (en el móvil, dentro del menú ⋯) y elige el idioma en la lista. Los cuatro primeros son los mismos que el instalador de Microsoft Office:

| Código | Idioma | Bandera |
| --- | --- | --- |
| `EN` | English | 🇺🇸 |
| `ES` | Español | 🇲🇽 |
| `FR` | Français | 🇫🇷 |
| `DE` | Deutsch | 🇩🇪 |
| `PT` | Português (Brasil) | 🇧🇷 |
| `ZH` | 中文 (简体) | 🇨🇳 |
| `ZH` | 中文 (繁體) | 🇹🇼 |
| `HI` | हिन्दी | 🇮🇳 |
| `AR` | العربية (de derecha a izquierda) | 🇸🇦 |
| `UR` | اردو (de derecha a izquierda) | 🇵🇰 |
| `RU` | Русский | 🇷🇺 |
| `JA` | 日本語 | 🇯🇵 |
| `KO` | 한국어 | 🇰🇷 |
| `IT` | Italiano | 🇮🇹 |
| `ID` | Bahasa Indonesia | 🇮🇩 |
| `BN` | বাংলা | 🇧🇩 |

La elección queda guardada en el navegador. La primera vez se usa el idioma del navegador si está disponible (`zh-TW`, `zh-HK` y `zh-Hant` abren en chino tradicional); si no, inglés. El menú se maneja también con el teclado: flechas para moverse, Inicio y Fin para ir al primero y al último, Escape para cerrarlo.

Las traducciones se redactaron sin revisión de hablantes nativos. Si notas un texto mal traducido, abre un issue con la plantilla **Revisión de traducción**. Para revisarlas en una hoja de cálculo, usa `npm run traducciones` (ver [Cómo contribuir](CONTRIBUTING.md)).

### Instalar como app

- Funciona sin conexión.
- Mantén pulsado el icono para ir directo a **Leer QR**, **Wi-Fi** o **Lote**.
- En Android, desde cualquier app pulsa **Compartir → QR Studio** y se crea el código con ese enlace o texto.

---

## Requisitos

| Requisito | Detalle |
| --- | --- |
| Navegador | Un navegador moderno: Chrome, Edge, Firefox o Safari |
| Node.js y npm | Solo para las pruebas y `npm start`. Opcional para usar la app |
| Sistema | Cualquiera: Windows, macOS, Linux, Android o iOS |
| Cuenta | No hace falta |

---

## Publicarlo

Es un sitio estático: no necesita servidor, base de datos ni compilación.

| Dónde | Cómo |
| --- | --- |
| **GitHub Pages** | Settings → Pages → rama `main`, carpeta `/`. Es donde vive la demo. |
| **Netlify** | Importa el repositorio. `netlify.toml` ya incluye las cabeceras de seguridad y de caché, y ejecuta las pruebas antes de publicar. |
| **Vercel** | Importa el repositorio. `vercel.json` ya incluye las cabeceras. |
| **Cualquier hosting** | Sube la carpeta tal cual, sin `node_modules` ni `tests`. |

Si lo publicas en otra dirección, cambia `https://matthew-garay.github.io/qr-studio/` en `index.html` (etiquetas `canonical`, `og:` y `twitter:`), `robots.txt`, `sitemap.xml` y `PUBLIC_URL` en `js/extras.js`.

La página incluye título y descripción para buscadores, vista previa al compartir el enlace, datos estructurados, `robots.txt`, `sitemap.xml`, página 404 propia, iconos para Android e iPhone y una política de seguridad de contenido que solo permite scripts del propio sitio.

---

## Pruebas

```bash
npm install          # solo la primera vez (dependencias de las pruebas en Chrome)
npm test             # pruebas unitarias en Node
npm run test:e2e     # pruebas en Chrome
npm run test:idiomas # los 16 idiomas en Chrome, teclado, 360 px y accesibilidad
```

| Tipo | Qué cubre | Cantidad |
| --- | --- | --- |
| Unitarias (`npm test`) | Codificación y lectura de los 12 tipos, UTM, legibilidad, idioma, limpieza de archivos importados, hoja de impresión, enlaces, colores del logo, ZIP, CSV y pegado desde hojas de cálculo | 95 |
| Navegador (`npm run test:e2e`) | 10 tamaños de pantalla, lectura de los 12 tipos, selector de color, descargas, enlaces de entrada y seguridad | — |
| Idiomas (`npm run test:idiomas`) | Los 16 idiomas: sin textos en español, dirección del texto, menú con teclado, menú en 360 px y auditoría de accesibilidad con axe-core (WCAG 2.x A y AA) | — |

Las pruebas se ejecutan en GitHub en cada cambio (`.github/workflows/pruebas.yml`). Para las de Chrome hace falta tener Chrome instalado; si no está en la ruta habitual, indícala en `CHROME_PATH`.

---

## Estructura del proyecto

<details>
<summary><b>📁 Ver el árbol de archivos</b></summary>

```text
qr-studio/
├── index.html               Interfaz
├── css/style.css            Estilos (tema claro y oscuro)
├── js/
│   ├── app.js               Estado, deshacer, formularios, exportar, biblioteca y lote
│   ├── extras.js            Leer códigos, hoja para imprimir, mis estilos, colores del logo, enlaces e instalación
│   ├── colorpicker.js       Selector de color
│   ├── i18n.js              Idioma: motor de traducción, banderas y cambio de idioma
│   ├── i18n/                Diccionarios: 15 idiomas en `js/i18n/` (el español es la clave)
│   ├── boot.js              Arranque: tema, política de seguridad y manifiesto
│   ├── render.js            Compone el código, el fondo y el marco en un SVG; exporta y prueba la lectura
│   ├── icons.js             Iconos de la interfaz y los 14 logos incluidos
│   ├── font-data.js         Fuente de los marcos incrustada (generada desde fonts/)
│   ├── core/                Lógica sin interfaz, probada en Node
│   │   ├── encode.js        Convierte cada formulario en el texto del código
│   │   ├── checks.js        Comprobaciones de legibilidad
│   │   ├── color.js         Conversión HEX, RGB, HSV y HSL
│   │   ├── zip.js           ZIP sin dependencias
│   │   ├── batch.js         Lectura de listas, CSV y celdas pegadas
│   │   ├── parse.js         Reconoce el tipo de un código leído
│   │   ├── sheet.js         Reparto de copias en la hoja
│   │   ├── share.js         Enlace del diseño
│   │   ├── palette.js       Colores principales de una imagen
│   │   └── sanitize.js      Limpieza de diseños importados
│   └── vendor/              Librerías de terceros (ver Licencia)
├── fonts/                   Fuente del marco
├── icons/                   Iconos de la app y vista previa
├── tests/                   Pruebas unitarias (Node) y pruebas en Chrome
├── docs/                    Arquitectura, decisiones de diseño (ADR) y solución de problemas
├── sw.js                    Service worker: funcionamiento sin conexión
├── manifest.webmanifest     Datos para instalar la app
├── netlify.toml, vercel.json   Cabeceras de seguridad y caché
├── CHANGELOG.md             Historial de versiones
├── CONTRIBUTING.md          Cómo contribuir
├── SECURITY.md              Cómo reportar vulnerabilidades
├── LICENSE                  Licencia MIT
└── README.md                Este archivo
```

---

</details>

## Documentación

| Documento | Para qué sirve |
| --- | --- |
| [Arquitectura](docs/architecture.md) | Cómo están organizados los módulos, el flujo de datos y las pruebas |
| [Decisiones de diseño (ADR)](docs/adr/) | Por qué no hay servidor, por qué las librerías van incluidas y cómo funciona la interfaz en dieciséis idiomas |
| [Solución de problemas](docs/troubleshooting.md) | Códigos que no se leen, cámara, biblioteca llena y más |
| [Código de conducta](CODE_OF_CONDUCT.md) | Cómo nos tratamos y cómo reportar un problema |
| [Cómo contribuir](CONTRIBUTING.md) | Configuración, pruebas, lista previa a un pull request y mensajes de commit |
| [Historial de cambios](CHANGELOG.md) | Qué cambió en cada versión |

---

## Preguntas frecuentes

**¿Mis datos salen de mi equipo?**
No. Todo se procesa en el navegador. La app no tiene cuentas ni servidor propio, y el enlace del diseño guarda la configuración en el fragmento `#` de la dirección, que no se envía a ningún servidor.

**¿Funciona sin conexión?**
Sí, una vez cargada. Si la instalas como app, queda disponible sin internet.

**¿Puedo usar los códigos en un negocio?**
Sí. El código fuente es MIT y los códigos que generas son tuyos. Revisa las licencias de los logos que subas, porque los tuyos deben ser tuyos o tener permiso para usarlos.

**¿Por qué mi código no se lee en el teléfono?**
Lo más común es un contraste bajo, un logo demasiado grande para el nivel de corrección o un tamaño de impresión muy pequeño. La app avisa de cada caso. Más detalles en [Solución de problemas](docs/troubleshooting.md).

**¿Cómo cambio el idioma?**
Con la bandera de la barra superior: se abre una lista para elegir. Ver [Idioma](#-idiomas).

**¿Puedo ayudar a traducirla o a mejorarla?**
Sí. Lee [Cómo contribuir](CONTRIBUTING.md) y abre un issue o un pull request.

---

## Tecnologías

| Librería | Versión | Uso |
| --- | --- | --- |
| [qr-code-styling](https://github.com/kozakdenys/qr-code-styling) | 1.9.2 | Dibujo del código |
| [jsQR](https://github.com/cozmo/jsQR) | 1.4.0 | Prueba de lectura |
| [jsPDF](https://github.com/parallax/jsPDF) | 2.5.2 | Exportación a PDF |
| [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) | — | Tipografía de la interfaz y de los marcos |

Sin frameworks ni compilación: HTML, CSS y JavaScript.

---

## Licencia

Código bajo la [licencia MIT](LICENSE).

Componentes de terceros incluidos en el proyecto:

| Componente | Licencia |
| --- | --- |
| qr-code-styling | MIT |
| jsPDF | MIT |
| jsQR | Apache-2.0 |
| Bricolage Grotesque | SIL Open Font License 1.1 |

---

<div align="center">
  <sub><b>QR Studio</b> &nbsp;·&nbsp; Versión 2.4.0 &nbsp;·&nbsp; Licencia MIT &nbsp;·&nbsp; <a href="https://github.com/Matthew-Garay">Matthew-Garay</a></sub>
</div>
