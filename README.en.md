# QR Studio

> Create custom QR codes, check that they scan, and download them. Everything runs in your browser.

[![Version 2.4.0](https://img.shields.io/badge/version-2.4.0-2B3BD6?style=for-the-badge)](CHANGELOG.md)
[![MIT license](https://img.shields.io/badge/license-MIT-17212B?style=for-the-badge)](LICENSE)
[![95 unit tests](https://img.shields.io/badge/tests-95%20unit-2E7D32?style=for-the-badge)](tests/)
[![Sixteen languages](https://img.shields.io/badge/languages-16-6A1B9A?style=for-the-badge)](#-languages)
[![No server, no accounts](https://img.shields.io/badge/no%20server-no%20accounts-455A64?style=for-the-badge)](#why-qr-studio)
[![Test status](https://github.com/Matthew-Garay/qr-studio/actions/workflows/pruebas.yml/badge.svg)](https://github.com/Matthew-Garay/qr-studio/actions/workflows/pruebas.yml)

**Languages:** English · [Español](README.md)

## Why QR Studio

- **Private.** Nothing is uploaded. Codes are generated in your browser, and the app works offline once installed.
- **Checked.** A built-in reader tests each code before you print it, and it warns about contrast, logo size, margins and density.
- **Customizable.** Colors and gradients, module and corner shapes, a logo or icon, frames and labels, and ready-made styles.
- **Ready to print.** PNG, JPG, WebP, SVG and PDF, plus print sheets with cut marks and batch export as a ZIP.
- **Sixteen languages.** Right-to-left support for Arabic and Urdu.
- **No build step.** Plain HTML, CSS and JavaScript.

## Demo

![Demo: a code is generated, the style changes, and the interface switches language, including Arabic, which is shown right to left](docs/img/demo.gif)

## Features

- **Twelve content types:** link, text, Wi-Fi, contact (vCard), email, SMS, phone, WhatsApp, event, location, social profile and crypto address.
- **Design:** colors, gradients, module shapes, eye and corner frames, a logo (upload, paste or built-in icon), margins and error correction.
- **Checks:** reading test with a built-in decoder, contrast and density warnings, and a byte counter.
- **Export:** PNG, JPG, WebP, SVG and PDF; sheets for printing; ZIP for batches from a CSV or a spreadsheet.
- **Library:** saved codes in the browser, with import and export.
- **Share:** shareable design links, and reading codes from a photo or the camera.

## Getting started

Open [the demo](https://matthew-garay.github.io/qr-studio/) or run it locally:

```bash
npx --yes serve -l 5173 .     # then open http://localhost:5173
```

No installation or compilation is needed to use the app. Node.js 22 or newer is only needed to run the tests.

## 🌐 Languages

Use the flag button in the top bar (on a phone, inside the ⋯ menu) and choose a language from the list. The first four match the Microsoft Office installer.

| Code | Language | |
| --- | --- | --- |
| `EN` | English | 🇺🇸 |
| `ES` | Español | 🇲🇽 |
| `FR` | Français | 🇫🇷 |
| `DE` | Deutsch | 🇩🇪 |
| `PT` | Português (Brasil) | 🇧🇷 |
| `ZH` | 中文 (简体) | 🇨🇳 |
| `ZH` | 中文 (繁體) | 🇹🇼 |
| `HI` | हिन्दी | 🇮🇳 |
| `AR` | العربية (right to left) | 🇸🇦 |
| `UR` | اردو (right to left) | 🇵🇰 |
| `RU` | Русский | 🇷🇺 |
| `JA` | 日本語 | 🇯🇵 |
| `KO` | 한국어 | 🇰🇷 |
| `IT` | Italiano | 🇮🇹 |
| `ID` | Bahasa Indonesia | 🇮🇩 |
| `BN` | বাংলা | 🇧🇩 |

Your choice is saved in the browser. On first visit the app uses your browser language when it is available, and English otherwise. The menu works with the keyboard: arrow keys to move, Home and End to jump, Escape to close.

The translations were written without review by native speakers. If you spot a wrong translation, open an issue with the **Revisión de traducción** template. You can also review them in a spreadsheet: see [how to contribute](CONTRIBUTING.md).

## Requirements

- A modern browser (Chrome, Edge, Firefox or Safari).
- Node.js 22 or newer, only for the tests and `npm start`.

## Tests

```bash
npm install          # first time only (test dependencies)
npm test             # unit tests in Node
npm run test:e2e     # browser tests in Chrome
npm run test:idiomas # all 16 languages in Chrome, keyboard, 360 px and accessibility (axe-core)
```

The tests run on GitHub Actions for every push and pull request ([workflow](.github/workflows/pruebas.yml)). The browser tests need Chrome; if it is not in the usual path, set `CHROME_PATH`.

## Project structure

```text
index.html          App shell and layout
css/style.css       Styles, themes and responsive layout
js/                 Application logic
js/core/            Pure functions: encoding, checks, colors, sheets, ZIP, CSV
js/i18n/            Translation dictionaries (Spanish text is the key)
tests/              Unit tests and browser tests
scripts/            Translation export and import, demo generation
docs/adr/           Architecture decision records
```

## Documentation

| Document | What it covers |
| --- | --- |
| [Architecture](docs/architecture.md) | Modules and data flow |
| [Decision records (ADR)](docs/adr/) | Why there is no server, why the libraries are bundled, how the interface is translated |
| [Changelog](CHANGELOG.md) | Changes by version |
| [How to contribute](CONTRIBUTING.md) | Setup, tests, pull request checklist and commit messages |
| [Code of conduct](CODE_OF_CONDUCT.md) | How we treat each other and how to report a problem |
| [Security](SECURITY.md) | How to report a vulnerability |

## FAQ

**Is my data sent anywhere?** No. Codes are generated in your browser. Uploaded images and the library stay on your device.

**Does it work offline?** Yes, once the app has loaded. You can also install it from the browser menu.

**Can I use the codes commercially?** The app is MIT licensed; see [LICENSE](LICENSE). Check the rights to any logo or image you upload, because the app does not check them.

**Can I add a language?** Yes. Copy `js/i18n/en.js`, translate the values, and register it in `js/i18n.js`. See [how to contribute](CONTRIBUTING.md).

## Contributing

Pull requests and issues are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, and follow the [code of conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE). Third-party libraries keep their own licenses; see the Spanish README, section Licencia.

---

<sub><b>QR Studio</b> &nbsp;·&nbsp; Version 2.4.0 &nbsp;·&nbsp; MIT license &nbsp;·&nbsp; <a href="https://github.com/Matthew-Garay">Matthew-Garay</a></sub>
