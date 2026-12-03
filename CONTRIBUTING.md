# Cómo contribuir

Gracias por ayudar. Lee esta guía antes de abrir un pull request.

## Reglas básicas

- QR Studio se ejecuta por completo en el navegador. **No se aceptan cambios que envíen datos del usuario a un servidor**, ni que agreguen seguimiento o analítica.
- No agregues dependencias cargadas desde una CDN. Las librerías van en `js/vendor/` (ver [ADR 0002](docs/adr/0002-librerias-incluidas.md)).
- Respeta la política de seguridad de contenido (CSP). Si necesitas otro origen, explica por qué en el pull request.
- Los problemas de seguridad se reportan en privado, según [SECURITY.md](SECURITY.md).

## Preparar el entorno

Necesitas Node.js 22 o superior. No hay que compilar nada.

```bash
git clone https://github.com/Matthew-Garay/qr-studio.git
cd qr-studio
npm test                 # pruebas unitarias
npm start                # sirve la app en http://localhost:5173
```

Para las pruebas en Chrome:

```bash
npm install --no-save --no-package-lock puppeteer-core@23.11.1
CHROME_PATH="ruta/al/chrome" npm run test:e2e
```

## Dónde va cada cambio

- **Formatos, comprobaciones, color, lote, ZIP, hoja y enlaces:** `js/core/`. Son funciones puras y deben tener pruebas en `tests/`.
- **Interfaz, formularios y exportación:** `js/app.js`, `js/extras.js`, `js/colorpicker.js` y `index.html`.
- **Dibujo del código y del marco:** `js/render.js`.

## Antes de abrir un pull request

- [ ] `npm test` pasa.
- [ ] Si cambiaste la interfaz o la exportación, ejecutaste `npm run test:e2e`.
- [ ] Si cambiaste archivos de la app (HTML, CSS o JS), subiste la versión de la caché en `sw.js` (`const CACHE = "qr-studio-vN"`). Sin eso, quienes usan la app sin conexión no reciben el cambio.
- [ ] Agregaste una entrada en `CHANGELOG.md` en la sección `[Sin publicar]`.
- [ ] Si el cambio toma una decisión de diseño, agregaste un ADR en `docs/adr/`.
- [ ] Revisaste la interfaz en un teléfono o con el ancho de 360 px.
- [ ] Si agregaste texto nuevo a la interfaz, lo agregaste también al diccionario `EN` de `js/i18n.js` (ver abajo).

## Agregar texto a la interfaz

La clave del diccionario es el texto en español, tal cual aparece en el código.

- Texto fijo en HTML o en JS: agrega la pareja en `EN` de `js/i18n.js`, por ejemplo `"Guardar": "Save"`.
- Texto con valores: usa `tr("Corrección {0}, margen {1}", ecc, margen)` y en `EN` escribe `"Correction {0}, margin {1}"`. Nunca armes el texto concatenando partes sueltas, porque no se puede traducir.
- Un atributo (`placeholder`, `title`, `aria-label`, `alt`, `aria-valuetext`) se traduce solo si su texto está en `EN`.

`tests/i18n.test.js` revisa que las claves con `{n}` tengan los mismos marcadores en inglés. Ver [ADR 0005](docs/adr/0005-interfaz-bilingue.md).

## Mensajes de commit

Usa mensajes en español, en presente y describiendo el cambio, como los del historial: `Agrega parámetros UTM al enlace`, `Corrige el pegado desde hojas de cálculo`.

## Versiones

Usamos [Versionado semántico](https://semver.org/lang/es/):

- **Mayor (X.0.0):** cambios que rompen algo que ya funcionaba.
- **Menor (x.Y.0):** funciones nuevas compatibles.
- **Parche (x.y.Z):** correcciones.

Al publicar una versión: mueve las entradas de `[Sin publicar]` a una sección con el número y la fecha, actualiza `version` en `package.json`, crea la etiqueta `vX.Y.Z` y publica la release.
