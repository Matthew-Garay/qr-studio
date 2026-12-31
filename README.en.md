<div align="center">

<img src="icons/icon-192.png" alt="QR Studio logo" width="88" height="88">

# QR Studio

**Create custom QR codes, check that they scan, and download them. Everything runs in your browser.**

12 content types &nbsp;·&nbsp; Fully custom design &nbsp;·&nbsp; PNG, SVG, PDF and print-ready EPS &nbsp;·&nbsp; No accounts, no server

[Español](README.md) &nbsp;·&nbsp; **English**

<br>

<img src="docs/img/tipos/enlace.svg" alt="Link" title="Link" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/wifi.svg" alt="Wi-Fi" title="Wi-Fi" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/contacto.svg" alt="Contact" title="Contact" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/correo.svg" alt="Email" title="Email" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/sms.svg" alt="SMS" title="SMS" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/llamada.svg" alt="Call" title="Call" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/whatsapp.svg" alt="WhatsApp" title="WhatsApp" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/ubicacion.svg" alt="Location" title="Location" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/evento.svg" alt="Event" title="Event" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/redes.svg" alt="Social" title="Social" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/texto.svg" alt="Text" title="Text" width="40" height="40">
&nbsp;&nbsp;
<img src="docs/img/tipos/cripto.svg" alt="Crypto" title="Crypto" width="40" height="40">

</div>

<br>

<p align="center">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="docs/img/escritorio-oscuro.png">
<img src="docs/img/escritorio-claro.png" alt="QR Studio: the form on the left, a code with a gradient and a frame in the middle, and the design options on the right" width="760">
</picture>
</p>

<p align="center">
<img src="docs/img/demo.gif" alt="Demo: a three-color gradient, a labeled frame and the DM Serif font are chosen, then the interface switches to Japanese, to right-to-left Arabic and back to Spanish" width="760">
</p>

<br>

## How to Use It

<table>
  <tr>
    <td width="33%" valign="top"><a href="#option-1--online-recommended"><b>1 · Online</b></a><br><sub>For most people. Open the page and start: there is nothing to install.</sub></td>
    <td width="33%" valign="top"><a href="#option-2--install-it-as-an-app"><b>2 · As an app</b></a><br><sub>It stays on your computer or phone and works offline.</sub></td>
    <td width="33%" valign="top"><a href="#option-3--a-local-copy"><b>3 · Local copy</b></a><br><sub>To read the code or host it on your own site.</sub></td>
  </tr>
</table>

> [!IMPORTANT]
> Always test the code with your phone's camera before printing many copies. The app reads it with a real reader while you design, but a phone is the final test.

### Option 1 · Online (recommended)

Open **[matthew-garay.github.io/qr-studio](https://matthew-garay.github.io/qr-studio/)** in Chrome, Edge, Firefox or Safari.

#### 1. Choose what the code opens

Link, text, Wi-Fi, contact, email, SMS, call, WhatsApp, location, event, social profile or crypto. Each form tells you what is missing.

#### 2. Design it

Pick a ready-made style or change the shape, colors, logo and frame. The **Will it scan?** panel warns you about anything that may stop the code from reading, with a button to fix it.

#### 3. Download it

<table>
  <tr>
    <th width="50%">Desktop</th>
    <th width="50%">Phone</th>
  </tr>
  <tr>
    <td valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/escritorio-oscuro.png"><img src="docs/img/escritorio-claro.png" alt="QR Studio on the desktop" width="400"></picture></td>
    <td valign="top" align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/img/movil-oscuro.png"><img src="docs/img/movil.png" alt="QR Studio on a phone: the code and the download options" width="220"></picture></td>
  </tr>
</table>

| Format | What for |
| --- | --- |
| PNG, JPG, WebP | Screens and social media, from 256 to 4096 px, or at a size in cm, mm or inches at 300 or 600 dpi |
| SVG | Vector, sharp at any size, with the frame font included |
| PDF | At the width you choose, with 3 or 5 mm bleed and optional crop marks |
| EPS | Print-ready vector, with the text converted to outlines |
| Print sheet | An A4 or Letter PDF with as many copies as fit, and crop marks |
| Batch (ZIP) | Up to 500 codes with the same design, from a list or a CSV with columns |

### Option 2 · Install it as an app

In Chrome or Edge, click **Install app** in the QR Studio bar or in the address bar. On Android, use the browser's ⋯ menu. Once installed:

- It works offline.
- Long-press the icon to jump straight to **Read QR**, **Wi-Fi** or **Batch**.
- On Android, tap **Share → QR Studio** in any app to make a code from that link or text.

### Option 3 · A local copy

**1.** Download the repository with **Code → Download ZIP** and extract it, or clone it:

```bash
git clone https://github.com/Matthew-Garay/qr-studio.git
```

**2.** Double-click `index.html`, or serve it on your computer:

```bash
npm start        # http://localhost:5173
```

There is nothing to build. It is a static site: to host it on your own domain, upload the folder to GitHub Pages, Netlify, Vercel or any host (without `node_modules` or `tests`). `netlify.toml` and `vercel.json` already include the security headers. If the address changes, update `https://matthew-garay.github.io/qr-studio/` in `index.html`, `robots.txt`, `sitemap.xml` and `PUBLIC_URL` in `js/extras.js`.

> [!NOTE]
> The codes are static: the content lives inside the code. If the link changes, you need to make and print a new one. In return they depend on no service and never expire.

<br>

## What You Can Customize

| Area | Options |
| --- | --- |
| Styles | 8 ready-made styles and your own saved styles |
| Shape | 6 module types, 6 corner frames and 6 corner centers, square or circular shape, and module size from 60 to 100 % |
| Color | Solid, or linear or radial gradients with 2 to 5 colors, for modules and background; a color per corner; transparent background; background image with adjustable intensity |
| Logo | Your image or one of 14 icons, cropped to a circle or rounded square, with a background plate and border |
| Frame and text | 9 frames (label, bubble, viewfinder, Wi-Fi card, sticker, table card…), subtitle, icon and 6 fonts |
| Technical settings | Error correction L, M, Q or H, and quiet zone |

The interface comes in **16 languages**, with Arabic and Urdu right to left, and has light and dark themes.

<br>

## Requirements

<table>
  <tr>
    <th></th>
    <th align="left">Requirement</th>
    <th align="left">Details</th>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/requisitos/navegador.svg" alt="" width="32" height="32"></td>
    <td><b>A modern browser</b></td>
    <td>Chrome, Edge, Firefox or Safari, on Windows, macOS, Linux, Android or iOS.</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/requisitos/conexion.svg" alt="" width="32" height="32"></td>
    <td><b>Internet the first time</b></td>
    <td>To load the page. After that it works offline.</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/requisitos/cuenta.svg" alt="" width="32" height="32"></td>
    <td><b>No account</b></td>
    <td>What you type is processed in your browser and never sent to a server.</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/requisitos/telefono.svg" alt="" width="32" height="32"></td>
    <td><b>A phone to test</b></td>
    <td>The iPhone and Android cameras read the codes without any app. Test checklist in <a href="docs/compatibilidad.md">compatibility</a> (Spanish).</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/img/requisitos/node.svg" alt="" width="32" height="32"></td>
    <td><b>Node.js</b> (optional)</td>
    <td>Only for <code>npm start</code> and the tests. Not needed to use the app.</td>
  </tr>
</table>

<br>

## FAQ

<details>
<summary><b>Does my data leave my device?</b></summary>
<br>
No. Everything is processed in the browser: no accounts, no analytics and no server of its own. The design link stores the settings in the <code>#</code> fragment of the address, which is never sent to a server.
</details>

<details>
<summary><b>Do the codes work on iPhone and Android?</b></summary>
<br>
Yes. Each type (Wi-Fi, contact, event, location…) uses the format both cameras read without extra apps. Crypto payments open only if the phone has a wallet for that coin.
</details>

<details>
<summary><b>Why doesn't my code scan?</b></summary>
<br>
The usual causes are low contrast, a logo too large for the chosen error correction, a strong background image or a very small print size. The <b>Will it scan?</b> panel warns you about each one, and if the test reader cannot read it, the app asks before you download. More in <a href="docs/troubleshooting.md">troubleshooting</a> (Spanish).
</details>

<details>
<summary><b>What format should I give a print shop?</b></summary>
<br>
EPS or PDF. The EPS is vector and has the text converted to outlines, so it does not depend on installed fonts. The PDF can include bleed and crop marks. If they ask for an image, use PNG at 300 dpi with the final size in centimeters.
</details>

<details>
<summary><b>Can I make many codes at once?</b></summary>
<br>
Yes, with <b>Batch</b>: a simple list, cells pasted from Excel or Google Sheets, or a CSV whose columns fill in the fields of any type, the file name and the frame text. There is a CSV template for each type, and rows with errors are listed with their row number.
</details>

<details>
<summary><b>Can I use the codes for my business?</b></summary>
<br>
Yes. The source code is MIT and the codes you make are yours. Logos you upload must be yours or used with permission.
</details>

<details>
<summary><b>A translation is wrong. How do I report it?</b></summary>
<br>
The translations have not been reviewed by native speakers. Open an issue with the <b>Revisión de traducción</b> (translation review) template, or review them in a spreadsheet with <code>npm run traducciones</code> (see <a href="CONTRIBUTING.md">contributing</a>).
</details>

<br>

## Project Structure

<table>
  <tr>
    <th colspan="2" align="left">App</th>
  </tr>
  <tr>
    <td><a href="index.html"><code>index.html</code></a></td>
    <td>The interface, hosted on <a href="https://matthew-garay.github.io/qr-studio/">GitHub Pages</a></td>
  </tr>
  <tr>
    <td><a href="css/style.css"><code>css/style.css</code></a></td>
    <td>Styles, light and dark themes</td>
  </tr>
  <tr>
    <td><a href="js"><code>js/</code></a></td>
    <td>State and forms (<code>app.js</code>), code drawing (<code>render.js</code>), reader, print sheet and install (<code>extras.js</code>), and the color and gradient editors</td>
  </tr>
  <tr>
    <td><a href="js/core"><code>js/core/</code></a></td>
    <td>Logic without UI, tested in Node: content of each type, scan warnings, batch and CSV, EPS, dpi, bleed and cleaning of imported files</td>
  </tr>
  <tr>
    <td><a href="js/i18n"><code>js/i18n/</code></a></td>
    <td>The fifteen language dictionaries (Spanish is the key)</td>
  </tr>
  <tr>
    <td><a href="fonts"><code>fonts/</code></a></td>
    <td>The six frame fonts, with their licenses</td>
  </tr>
  <tr>
    <td><a href="sw.js"><code>sw.js</code></a></td>
    <td>Offline support</td>
  </tr>
  <tr>
    <th colspan="2" align="left">Tests and CI</th>
  </tr>
  <tr>
    <td><a href="tests"><code>tests/*.test.js</code></a></td>
    <td>172 unit tests in Node (<code>npm test</code>)</td>
  </tr>
  <tr>
    <td><a href="tests/e2e/browser.js"><code>tests/e2e/browser.js</code></a></td>
    <td>Chrome tests: screens from 320 to 1920 px, reading of the 12 types and of each design, export, EPS, batch, offline and security (<code>npm run test:e2e</code>)</td>
  </tr>
  <tr>
    <td><a href="tests/e2e/idiomas.js"><code>tests/e2e/idiomas.js</code></a></td>
    <td>The 16 languages: no Spanish left over, text direction, keyboard and accessibility with axe-core (<code>npm run test:idiomas</code>)</td>
  </tr>
  <tr>
    <td><a href=".github/workflows/pruebas.yml"><code>.github/workflows/pruebas.yml</code></a></td>
    <td>On every change: the three test suites, with Ghostscript to check the EPS files</td>
  </tr>
  <tr>
    <td><a href=".github/workflows/docs.yml"><code>.github/workflows/docs.yml</code></a></td>
    <td>Markdown style and broken links</td>
  </tr>
  <tr>
    <th colspan="2" align="left">Documentation</th>
  </tr>
  <tr>
    <td><a href="README.en.md"><code>README.en.md</code></a></td>
    <td>This guide, also in <a href="README.md">Spanish</a></td>
  </tr>
  <tr>
    <td><a href="docs/architecture.md"><code>docs/architecture.md</code></a></td>
    <td>How the modules are organized and how data flows (Spanish)</td>
  </tr>
  <tr>
    <td><a href="docs/compatibilidad.md"><code>docs/compatibilidad.md</code></a></td>
    <td>Checklist to test each type with an iPhone and an Android phone (Spanish)</td>
  </tr>
  <tr>
    <td><a href="docs/troubleshooting.md"><code>docs/troubleshooting.md</code></a></td>
    <td>Codes that do not scan, camera, full library and more (Spanish)</td>
  </tr>
  <tr>
    <td><a href="docs/adr"><code>docs/adr/</code></a></td>
    <td>The design decisions behind the project</td>
  </tr>
  <tr>
    <td><a href="CHANGELOG.md"><code>CHANGELOG.md</code></a></td>
    <td>What changed in each version</td>
  </tr>
  <tr>
    <th colspan="2" align="left">Community</th>
  </tr>
  <tr>
    <td><a href="CONTRIBUTING.md"><code>CONTRIBUTING.md</code></a></td>
    <td>How to contribute</td>
  </tr>
  <tr>
    <td><a href="SECURITY.md"><code>SECURITY.md</code></a></td>
    <td>How to report a vulnerability</td>
  </tr>
  <tr>
    <td><a href="CODE_OF_CONDUCT.md"><code>CODE_OF_CONDUCT.md</code></a></td>
    <td>Community guidelines</td>
  </tr>
  <tr>
    <td><a href=".github/ISSUE_TEMPLATE"><code>.github/ISSUE_TEMPLATE/</code></a></td>
    <td>Forms for bug reports, ideas and translation reviews</td>
  </tr>
  <tr>
    <td><a href="LICENSE"><code>LICENSE</code></a></td>
    <td>MIT License</td>
  </tr>
</table>

<br>

## Contact

<div align="center">

<a href="https://github.com/Matthew-Garay" title="GitHub"><img src="docs/img/contacto/github.svg" alt="GitHub" width="52" height="52"></a>&nbsp;&nbsp;&nbsp;&nbsp;<a href="https://www.linkedin.com/in/matthewgarayperez/" title="LinkedIn"><img src="docs/img/contacto/linkedin.svg" alt="LinkedIn" width="52" height="52"></a>

</div>

<br>

---

<div align="center">
  <sub><b>QR Studio</b> &nbsp;·&nbsp; Version 2.5.0 &nbsp;·&nbsp; MIT License</sub><br>
  <sub>Built with <a href="https://github.com/kozakdenys/qr-code-styling">qr-code-styling</a>, <a href="https://github.com/cozmo/jsQR">jsQR</a>, <a href="https://github.com/parallax/jsPDF">jsPDF</a> and <a href="https://github.com/opentypejs/opentype.js">opentype.js</a>. Fonts under the SIL Open Font License 1.1.</sub>
</div>
