<div align="center">

<img src="icons/icon-192.png" alt="Logo de QR Studio" width="88" height="88">

# QR Studio

**Crea códigos QR personalizados, comprueba que se leen y descárgalos. Todo en tu navegador.**

12 tipos de contenido &nbsp;·&nbsp; Diseño a tu medida &nbsp;·&nbsp; PNG, SVG, PDF y EPS para imprenta &nbsp;·&nbsp; Sin cuentas ni servidor

**Español** &nbsp;·&nbsp; [English](README.en.md)

<br>

<img src="docs/img/tipos/enlace.svg" alt="Enlace" title="Enlace" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/wifi.svg" alt="Wi-Fi" title="Wi-Fi" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/contacto.svg" alt="Contacto" title="Contacto" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/correo.svg" alt="Correo" title="Correo" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/sms.svg" alt="SMS" title="SMS" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/llamada.svg" alt="Llamada" title="Llamada" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/whatsapp.svg" alt="WhatsApp" title="WhatsApp" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/ubicacion.svg" alt="Ubicación" title="Ubicación" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/evento.svg" alt="Evento" title="Evento" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/redes.svg" alt="Redes" title="Redes" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/texto.svg" alt="Texto" title="Texto" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/cripto.svg" alt="Cripto" title="Cripto" width="40" height="40">

</div>

<br>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="docs/img/escritorio-oscuro.png">
<img src="docs/img/escritorio-claro.png" alt="QR Studio: el formulario a la izquierda, el código con un degradado y un marco al centro, y las opciones de diseño a la derecha" width="760">
</picture>
</p>

<p align="center">
<img src="docs/img/demo.gif" alt="Demostración: se elige un degradado de tres colores, un marco con etiqueta y la fuente DM Serif, y la interfaz cambia a japonés, a árabe de derecha a izquierda y de vuelta al español" width="760">
</p>

<br>

## Cómo usarlo

<table>
  <tr>
    <td width="33%" valign="top"><a href="#opción-1--en-línea-recomendada"><b>1 · En línea</b></a><br><sub>Para casi todo el mundo. Abre la página y empieza: no hay nada que instalar.</sub></td>
    <td width="33%" valign="top"><a href="#opción-2--instalarla-como-app"><b>2 · Como app</b></a><br><sub>Queda en tu equipo o teléfono y funciona sin conexión.</sub></td>
    <td width="33%" valign="top"><a href="#opción-3--una-copia-local"><b>3 · Copia local</b></a><br><sub>Para revisar el código o publicarla en tu propio sitio.</sub></td>
  </tr>
</table>

> [!IMPORTANT]
> Prueba siempre el código con la cámara de tu teléfono antes de imprimir muchas copias. La app lo lee con un lector real mientras diseñas, pero la prueba definitiva es un teléfono.

### Opción 1 · En línea (recomendada)

Abre **[matthew-garay.github.io/qr-studio](https://matthew-garay.github.io/qr-studio/)** en Chrome, Edge, Firefox o Safari.

#### 1. Elige qué abrirá el código

Enlace, texto, Wi-Fi, contacto, correo, SMS, llamada, WhatsApp, ubicación, evento, redes sociales o cripto. Cada formulario te dice qué falta.

#### 2. Diséñalo

Elige un estilo listo o cambia la forma, los colores, el logo y el marco. El panel **¿Se podrá escanear?** avisa si algo puede impedir la lectura y trae un botón para corregirlo.

#### 3. Descárgalo

<table>
  <tr>
    <th width="50%">Escritorio</th>
    <th width="50%">Teléfono</th>
  </tr>
  <tr>
    <td valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/escritorio-oscuro.png"><img src="docs/img/escritorio-claro.png" alt="QR Studio en el escritorio" width="400"></picture></td>
    <td valign="top" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/movil-oscuro.png"><img src="docs/img/movil.png" alt="QR Studio en el teléfono: el código y las opciones de descarga" width="220"></picture></td>
  </tr>
</table>

| Formato | Para qué |
| --- | --- |
| PNG, JPG, WebP | Pantallas y redes, de 256 a 4096 px, o a un tamaño en cm, mm o pulgadas a 300 o 600 ppp |
| SVG | Vectorial, nítido a cualquier tamaño, con la fuente del marco incluida |
| PDF | Del ancho que indiques, con sangrado de 3 o 5 mm y marcas de corte opcionales |
| EPS | Vectorial para imprenta, con el texto convertido en curvas |
| Hoja para imprimir | Un PDF A4 o Carta con todas las copias que quepan y marcas de corte |
| Lote (ZIP) | Hasta 500 códigos con el mismo diseño, desde una lista o un CSV con columnas |

### Opción 2 · Instalarla como app

En Chrome o Edge, pulsa **Instalar app** en la barra de QR Studio o en la de direcciones. En Android, usa el menú ⋯ del navegador. Una vez instalada:

- Funciona sin conexión.
- Mantén pulsado el icono para ir directo a **Leer QR**, **Wi-Fi** o **Lote**.
- En Android, desde cualquier app pulsa **Compartir → QR Studio** y se crea el código con ese enlace o texto.

### Opción 3 · Una copia local

**1.** Descarga el repositorio con **Code → Download ZIP** y extráelo, o clónalo:

```bash
git clone https://github.com/Matthew-Garay/qr-studio.git
```

**2.** Abre `index.html` con doble clic, o sírvela en tu equipo:

```bash
npm start        # http://localhost:5173
```

No hay nada que compilar. Es un sitio estático: para publicarlo en tu propio dominio, sube la carpeta a GitHub Pages, Netlify, Vercel o cualquier hosting (sin `node_modules` ni `tests`). `netlify.toml` y `vercel.json` ya traen las cabeceras de seguridad. Si cambias la dirección, actualiza `https://matthew-garay.github.io/qr-studio/` en `index.html`, `robots.txt`, `sitemap.xml` y `PUBLIC_URL` en `js/extras.js`.

> [!NOTE]
> Los códigos son estáticos: el contenido va dentro del código. Si cambias el enlace, hay que generar e imprimir uno nuevo. A cambio, no dependen de ningún servicio y nunca caducan.

<br>

## Qué puedes personalizar

| Área | Opciones |
| --- | --- |
| Estilos | 8 estilos listos y tus propios estilos guardados |
| Forma | 6 tipos de módulo, 6 marcos y 6 centros de esquina, silueta cuadrada o circular, y tamaño de módulo del 60 al 100 % |
| Color | Liso o degradado lineal o radial de 2 a 5 colores, en módulos y fondo; un color por esquina; fondo transparente; imagen de fondo con intensidad |
| Logo | Tu imagen o uno de los 14 iconos, con recorte en círculo o redondeado, placa de fondo y borde |
| Marco y texto | 9 marcos (etiqueta, globo, visor, tarjeta Wi-Fi, sticker, tarjeta de mesa…), subtítulo, icono y 6 fuentes |
| Ajustes técnicos | Corrección de errores L, M, Q o H y margen libre |

La interfaz está en **16 idiomas**, con árabe y urdu de derecha a izquierda, y tiene tema claro y oscuro.

<br>

## Requisitos

<table>
  <tr>
    <th></th>
    <th align="left">Requisito</th>
    <th align="left">Detalles</th>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/requisitos/navegador.svg" alt="" width="32" height="32"></td>
    <td><b>Un navegador moderno</b></td>
    <td>Chrome, Edge, Firefox o Safari, en Windows, macOS, Linux, Android o iOS.</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/requisitos/conexion.svg" alt="" width="32" height="32"></td>
    <td><b>Internet la primera vez</b></td>
    <td>Para cargar la página. Después funciona sin conexión.</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/requisitos/cuenta.svg" alt="" width="32" height="32"></td>
    <td><b>Ninguna cuenta</b></td>
    <td>Lo que escribes se procesa en tu navegador y no se envía a ningún servidor.</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/requisitos/telefono.svg" alt="" width="32" height="32"></td>
    <td><b>Un teléfono para probar</b></td>
    <td>La cámara del iPhone o de Android lee los códigos sin instalar nada. Lista de prueba en <a href="docs/compatibilidad.md">compatibilidad</a>.</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/requisitos/node.svg" alt="" width="32" height="32"></td>
    <td><b>Node.js</b> (opcional)</td>
    <td>Solo para <code>npm start</code> y las pruebas. No hace falta para usar la app.</td>
  </tr>
</table>

<br>

## Preguntas frecuentes

<details>
<summary><b>¿Mis datos salen de mi equipo?</b></summary>
<br>
No. Todo se procesa en el navegador: no hay cuentas, analíticas ni servidor propio. El enlace del diseño guarda la configuración en el fragmento <code>#</code> de la dirección, que nunca se envía a un servidor.
</details>

<details>
<summary><b>¿Funcionan en iPhone y en Android?</b></summary>
<br>
Sí. Los formatos de cada tipo (Wi-Fi, contacto, evento, ubicación…) son los que leen las cámaras de los dos sistemas sin apps extra. Los pagos en cripto solo se abren si el teléfono tiene una billetera de esa moneda.
</details>

<details>
<summary><b>¿Por qué mi código no se lee?</b></summary>
<br>
Lo más común es poco contraste, un logo demasiado grande para la corrección elegida, una imagen de fondo muy intensa o un tamaño de impresión muy pequeño. El panel <b>¿Se podrá escanear?</b> avisa de cada caso, y si el lector de prueba no puede leerlo, la app te pregunta antes de descargarlo. Más en <a href="docs/troubleshooting.md">solución de problemas</a>.
</details>

<details>
<summary><b>¿Qué formato le doy a una imprenta?</b></summary>
<br>
EPS o PDF. El EPS es vectorial y lleva el texto en curvas, así que no depende de fuentes instaladas. El PDF puede llevar sangrado y marcas de corte. Si piden una imagen, usa PNG a 300 ppp con el tamaño final en centímetros.
</details>

<details>
<summary><b>¿Puedo crear muchos códigos a la vez?</b></summary>
<br>
Sí, con <b>Lote</b>: una lista simple, celdas pegadas desde Excel o Google Sheets, o un CSV con columnas que rellenan los campos de cualquier tipo, el nombre del archivo y el texto del marco. Hay una plantilla CSV para cada tipo, y las filas con errores se listan con su número.
</details>

<details>
<summary><b>¿Puedo usar los códigos en mi negocio?</b></summary>
<br>
Sí. El código fuente es MIT y los códigos que generas son tuyos. Los logos que subas deben ser tuyos o tener permiso para usarlos.
</details>

<details>
<summary><b>Una traducción está mal. ¿Cómo aviso?</b></summary>
<br>
Las traducciones no las han revisado hablantes nativos. Abre un issue con la plantilla <b>Revisión de traducción</b>, o revísalas en una hoja de cálculo con <code>npm run traducciones</code> (ver <a href="CONTRIBUTING.md">cómo contribuir</a>).
</details>

<br>

## Estructura del proyecto

<table>
  <tr>
    <th colspan="2" align="left">App</th>
  </tr>
  <tr>
    <td><a href="index.html"><code>index.html</code></a></td>
    <td>La interfaz, publicada en <a href="https://matthew-garay.github.io/qr-studio/">GitHub Pages</a></td>
  </tr>
  <tr>
    <td><a href="css/style.css"><code>css/style.css</code></a></td>
    <td>Estilos, tema claro y oscuro</td>
  </tr>
  <tr>
    <td><a href="js"><code>js/</code></a></td>
    <td>Estado y formularios (<code>app.js</code>), dibujo del código (<code>render.js</code>), lector, hoja e instalación (<code>extras.js</code>) y editores de color y degradado</td>
  </tr>
  <tr>
    <td><a href="js/core"><code>js/core/</code></a></td>
    <td>Lógica sin interfaz y probada en Node: contenido de cada tipo, avisos de lectura, lote y CSV, EPS, ppp, sangrado y limpieza de archivos importados</td>
  </tr>
  <tr>
    <td><a href="js/i18n"><code>js/i18n/</code></a></td>
    <td>Los quince diccionarios de idioma (el español es la clave)</td>
  </tr>
  <tr>
    <td><a href="fonts"><code>fonts/</code></a></td>
    <td>Las seis fuentes de los marcos, con su licencia</td>
  </tr>
  <tr>
    <td><a href="sw.js"><code>sw.js</code></a></td>
    <td>Funcionamiento sin conexión</td>
  </tr>
  <tr>
    <th colspan="2" align="left">Pruebas y CI</th>
  </tr>
  <tr>
    <td><a href="tests"><code>tests/*.test.js</code></a></td>
    <td>172 pruebas unitarias en Node (<code>npm test</code>)</td>
  </tr>
  <tr>
    <td><a href="tests/e2e/browser.js"><code>tests/e2e/browser.js</code></a></td>
    <td>Pruebas en Chrome: pantallas de 320 a 1920 px, lectura de los 12 tipos y de cada diseño, exportación, EPS, lote, sin conexión y seguridad (<code>npm run test:e2e</code>)</td>
  </tr>
  <tr>
    <td><a href="tests/e2e/idiomas.js"><code>tests/e2e/idiomas.js</code></a></td>
    <td>Los 16 idiomas: sin textos en español, dirección del texto, teclado y accesibilidad con axe-core (<code>npm run test:idiomas</code>)</td>
  </tr>
  <tr>
    <td><a href=".github/workflows/pruebas.yml"><code>.github/workflows/pruebas.yml</code></a></td>
    <td>En cada cambio: las tres pruebas, con Ghostscript para validar los EPS</td>
  </tr>
  <tr>
    <td><a href=".github/workflows/docs.yml"><code>.github/workflows/docs.yml</code></a></td>
    <td>Estilo de los Markdown y enlaces rotos</td>
  </tr>
  <tr>
    <th colspan="2" align="left">Documentación</th>
  </tr>
  <tr>
    <td><a href="README.md"><code>README.md</code></a></td>
    <td>Esta guía, también en <a href="README.en.md">inglés</a></td>
  </tr>
  <tr>
    <td><a href="docs/architecture.md"><code>docs/architecture.md</code></a></td>
    <td>Cómo están organizados los módulos y el flujo de datos</td>
  </tr>
  <tr>
    <td><a href="docs/compatibilidad.md"><code>docs/compatibilidad.md</code></a></td>
    <td>Lista para probar cada tipo con un iPhone y un Android</td>
  </tr>
  <tr>
    <td><a href="docs/troubleshooting.md"><code>docs/troubleshooting.md</code></a></td>
    <td>Códigos que no se leen, cámara, biblioteca llena y más</td>
  </tr>
  <tr>
    <td><a href="docs/adr"><code>docs/adr/</code></a></td>
    <td>Las decisiones de diseño del proyecto</td>
  </tr>
  <tr>
    <td><a href="CHANGELOG.md"><code>CHANGELOG.md</code></a></td>
    <td>Qué cambió en cada versión</td>
  </tr>
  <tr>
    <th colspan="2" align="left">Comunidad</th>
  </tr>
  <tr>
    <td><a href="CONTRIBUTING.md"><code>CONTRIBUTING.md</code></a></td>
    <td>Cómo contribuir</td>
  </tr>
  <tr>
    <td><a href="SECURITY.md"><code>SECURITY.md</code></a></td>
    <td>Cómo reportar una vulnerabilidad</td>
  </tr>
  <tr>
    <td><a href="CODE_OF_CONDUCT.md"><code>CODE_OF_CONDUCT.md</code></a></td>
    <td>Normas de la comunidad</td>
  </tr>
  <tr>
    <td><a href=".github/ISSUE_TEMPLATE"><code>.github/ISSUE_TEMPLATE/</code></a></td>
    <td>Formularios para errores, ideas y revisiones de traducción</td>
  </tr>
  <tr>
    <td><a href="LICENSE"><code>LICENSE</code></a></td>
    <td>Licencia MIT</td>
  </tr>
</table>

<br>

## Contacto

<div align="center">

<a href="https://github.com/Matthew-Garay" title="GitHub"><img src="docs/img/contacto/github.svg" alt="GitHub" width="52" height="52"></a>&nbsp;&nbsp;&nbsp;&nbsp;<a href="https://www.linkedin.com/in/matthewgarayperez/" title="LinkedIn"><img src="docs/img/contacto/linkedin.svg" alt="LinkedIn" width="52" height="52"></a>

</div>

<br>

---

<div align="center">
  <sub><b>QR Studio</b> &nbsp;·&nbsp; Versión 2.5.0 &nbsp;·&nbsp; Licencia MIT</sub><br>
  <sub>Hecho con <a href="https://github.com/kozakdenys/qr-code-styling">qr-code-styling</a>, <a href="https://github.com/cozmo/jsQR">jsQR</a>, <a href="https://github.com/parallax/jsPDF">jsPDF</a> y <a href="https://github.com/opentypejs/opentype.js">opentype.js</a>. Fuentes con licencia SIL OFL 1.1.</sub>
</div>
