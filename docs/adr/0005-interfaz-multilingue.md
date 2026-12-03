# ADR 0005: Interfaz en cuatro idiomas con diccionarios

- **Estado:** Aceptada (reemplaza al ADR 0004)
- **Fecha:** 2026-12-03

## Contexto

La interfaz solo estaba en español. Se pidió una versión en inglés con un selector de idioma con bandera, y que los idiomas coincidan con los del instalador de Microsoft Office (inglés, español, francés y alemán). En el instalador, el español se muestra con la bandera de México.

Traducir cada texto cambiando las llamadas en el código sería un refactor grande. Además, los mensajes armados por concatenación (por ejemplo, `"Corrección " + ecc`) no se pueden traducir por texto exacto.

## Decisión

- Un diccionario por idioma: `js/i18n/en.js`, `js/i18n/fr.js` y `js/i18n/de.js`. El español no tiene diccionario: la clave es el texto en español.
- `js/i18n.js` es el motor. Expone `t(clave, ...valores)`, `setLang`, `toggle`, `locale` y los idiomas (`LANGS`), en el orden del botón: EN → ES → FR → DE.
- Los mensajes con valores usan `tr("Corrección {0}, margen {1}", ecc, margen)`, con marcadores numerados.
- Para los textos que ya están en el DOM (HTML, textos que la app crea después, atributos `placeholder`, `title`, `aria-label`, `alt`, `aria-valuetext`), un observador de mutaciones los traduce al idioma activo. Un mapa inverso (traducción → clave) permite cambiar de idioma sin perder el texto que ya está en pantalla.
- Al cambiar de idioma, la app vuelve a componer los textos con valores (avisos, resumen de diseño).
- El idioma inicial es el guardado en `localStorage` (`qrstudio.idioma`); si no hay, el primero de `navigator.languages` que sea compatible; si no, inglés.
- Las fechas usan la configuración regional del idioma activo (`en-US`, `es-MX`, `fr-FR`, `de-DE`).
- Las banderas son SVG incrustados (sin imágenes externas).
- Los módulos de `js/core/` usan el mismo diccionario, así que sus pruebas en Node cubren las traducciones.

## Consecuencias

- Positivo: añadir un texto es agregar la clave en los cuatro diccionarios (`en`, `fr`, `de`; el español es la clave).
- Positivo: una clave sin traducción nunca rompe la interfaz; se muestra en español.
- Positivo: `tests/i18n.test.js` comprueba que los diccionarios tengan exactamente las mismas claves y que los marcadores `{n}` coincidan.
- Negativo: un texto que el código arma con partes sueltas (`"a" + variable`) no se traduce. Hay que escribirlo con `tr()`.
- Negativo: si dos textos en español distintos tienen la misma traducción (por ejemplo, «Cuadrado» y «Cuadrada» en inglés son «Square»), al volver al español el texto puede mostrar la primera de las dos claves. Es una limitación conocida: se resuelve dando a cada texto su propia traducción.
- Negativo: el observador agrega trabajo cada vez que cambia el DOM. Se pausa mientras se escribe para no reaccionar a sus propios cambios.
- Pendiente: revisar la calidad de las traducciones al francés y al alemán con hablantes nativos.
