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
CHROME_PATH="ruta/al/chrome" npm run test:idiomas   # recorre los 16 idiomas
```

## Dónde va cada cambio

- **Formatos, comprobaciones, color, lote, ZIP, hoja y enlaces:** `js/core/`. Son funciones puras y deben tener pruebas en `tests/`.
- **Interfaz, formularios y exportación:** `js/app.js`, `js/extras.js`, `js/colorpicker.js` y `index.html`.
- **Dibujo del código y del marco:** `js/render.js`.

## Antes de abrir un pull request

- [ ] `npm test` pasa.
- [ ] Si cambiaste la interfaz o la exportación, ejecutaste `npm run test:e2e`.
- [ ] Si cambiaste textos o el menú de idiomas, ejecutaste `npm run test:idiomas`.
- [ ] Si cambiaste archivos de la app (HTML, CSS o JS), subiste la versión de la caché en `sw.js` (`const CACHE = "qr-studio-vN"`). Sin eso, quienes usan la app sin conexión no reciben el cambio.
- [ ] Agregaste una entrada en `CHANGELOG.md` en la sección `[Sin publicar]`.
- [ ] Si el cambio toma una decisión de diseño, agregaste un ADR en `docs/adr/`.
- [ ] Revisaste la interfaz en un teléfono o con el ancho de 360 px.
- [ ] Si agregaste texto nuevo a la interfaz, lo agregaste a los diez diccionarios de `js/i18n/` (ver abajo).

## Agregar texto a la interfaz

La clave del diccionario es el texto en español, tal cual aparece en el código. El español no tiene diccionario propio.

1. Escribe el texto en español en el código o en el HTML.
2. Agrega la misma clave a todos los archivos de `js/i18n/` (`en`, `fr`, `de`, `pt`, `zh`, `hi`, `ar`, `ru`, `ja`, `zh-TW`, `ko`, `it`, `id`, `bn`, `ur`), con la traducción en cada idioma. Por ejemplo, `"Guardar": "Save"`, `"Guardar": "Enregistrer"`, `"Guardar": "Speichern"`, `"Guardar": "Salvar"`. Si el texto tiene valores, usa los mismos marcadores `{0}`, `{1}` en todos. `npm test` comprueba que no falte ninguna clave.
3. Si el texto lleva valores, usa `tr("Corrección {0}, margen {1}", ecc, margen)` y conserva los mismos marcadores `{0}`, `{1}` en cada traducción. Nunca armes el texto concatenando partes sueltas, porque no se puede traducir.
4. Un atributo (`placeholder`, `title`, `aria-label`, `alt`, `aria-valuetext`) se traduce solo si su texto está en el diccionario.

`npm test` (en `tests/i18n.test.js`) revisa que todos los diccionarios tengan exactamente las mismas claves que el texto en español de `en.js` y que los marcadores `{n}` coincidan. Si falta una traducción, la prueba falla. Ver [ADR 0005](docs/adr/0005-interfaz-multilingue.md).

### Revisar traducciones

Las traducciones se pueden revisar sin programar. Exporta todos los textos a una hoja de cálculo y, después de corregirlos, impórtalos de vuelta:

```bash
node scripts/traducciones.js > traducciones.csv            # una fila por texto, una columna por idioma
node scripts/traducciones.js --importar traducciones.csv   # escribe los diccionarios
```

La importación rechaza claves nuevas, celdas vacías y marcadores `{n}` cambiados, y en ese caso no escribe nada. Si hablas uno de estos idiomas y quieres ayudar, abre un issue con la plantilla «Revisión de traducción».

### Regenerar la demo

`docs/img/demo.gif` se genera con `npm run demo`. Hacen falta Chrome y Python con Pillow (`pip install pillow`). El script `scripts/demo-gif.js` captura los fotogramas y `scripts/demo-gif.py` los une en el GIF.

## Código de conducta

Participar en el proyecto implica seguir el [código de conducta](CODE_OF_CONDUCT.md).

## Mensajes de commit

Usa mensajes en español, en presente y describiendo el cambio, como los del historial: `Agrega parámetros UTM al enlace`, `Corrige el pegado desde hojas de cálculo`.

## Versiones

Usamos [Versionado semántico](https://semver.org/lang/es/):

- **Mayor (X.0.0):** cambios que rompen algo que ya funcionaba.
- **Menor (x.Y.0):** funciones nuevas compatibles.
- **Parche (x.y.Z):** correcciones.

Al publicar una versión: mueve las entradas de `[Sin publicar]` a una sección con el número y la fecha, actualiza `version` en `package.json`, crea la etiqueta `vX.Y.Z` y publica la release.
