# ADR 0005: Interfaz en dieciséis idiomas con diccionarios

- **Estado:** Aceptada (reemplaza al ADR 0004)
- **Fecha:** 2026-12-03

## Contexto

La interfaz solo estaba en español. Se pidió una versión en inglés con un selector de idioma con bandera, y que los primeros idiomas coincidan con los del instalador de Microsoft Office (inglés, español, francés y alemán). En el instalador, el español se muestra con la bandera de México.

Después se amplió a los idiomas más hablados del mundo: portugués (Brasil), chino, hindi, ruso, japonés, coreano, italiano, indonesio y bengalí. El chino se ofrece en simplificado y en tradicional. Dos idiomas se escriben de derecha a izquierda, el árabe y el urdu, así que el diseño tiene que poder invertirse.

Traducir cada texto cambiando las llamadas en el código sería un refactor grande. Además, los mensajes armados por concatenación (por ejemplo, `"Corrección " + ecc`) no se pueden traducir por texto exacto.

## Decisión

- Un diccionario por idioma en `js/i18n/`: `en`, `fr`, `de`, `pt`, `zh`, `zh-TW`, `hi`, `ar`, `ru`, `ja`, `ko`, `it`, `id`, `bn` y `ur`. El español no tiene diccionario: la clave es el texto en español.
- `js/i18n.js` es el motor. Expone `t(clave, ...valores)`, `setLang`, `locale`, `isRtl`, `matchTag` y la lista de idiomas (`LANGS`), en el orden del menú: EN, ES, FR, DE, PT, ZH, HI, AR, RU, JA, ZH-TW, KO, IT, ID, BN, UR.
- El selector es un menú desplegable (`role="menu"` con botones `menuitemradio`), no un botón que cicla. Se maneja con teclado: las flechas mueven el foco, Inicio y Fin van al primero y al último, Escape cierra y devuelve el foco al botón. Un clic fuera lo cierra. Si el menú no cabe en la pantalla, tiene altura máxima con desplazamiento.
- Los idiomas se escriben con su propio nombre (Español, Deutsch, 中文 (繁體), العربية…), como en cualquier selector de idioma.
- Los mensajes con valores usan `tr("Corrección {0}, margen {1}", ecc, margen)`, con marcadores numerados.
- Para los textos que ya están en el DOM (HTML, textos que la app crea después, atributos `placeholder`, `title`, `aria-label`, `alt`, `aria-valuetext`), un observador de mutaciones los traduce al idioma activo. Un mapa inverso (traducción → clave) permite cambiar de idioma sin perder el texto que ya está en pantalla.
- Al cambiar de idioma, la app vuelve a componer los textos con valores (avisos, resumen de diseño).
- Idiomas de derecha a izquierda: `isRtl(código)` devuelve `true` para el árabe y el urdu. Al cambiar de idioma se ajusta `dir` en `<html>`; el CSS usa propiedades lógicas (`inset-inline-end`, `text-align: start`) para que el menú y el panel se inviertan sin reglas aparte.
- El idioma inicial es el guardado en `localStorage` (`qrstudio.idioma`). Si no hay, `matchTag` busca el primero de `navigator.languages` que sea compatible: primero la coincidencia exacta (`pt-BR` no existe, así que se usa `pt`), luego el idioma base, y `zh-TW`, `zh-HK` o `zh-Hant` abren en chino tradicional. Si no hay coincidencia, inglés.
- Las fechas usan la configuración regional del idioma activo (`en-US`, `es-MX`, `fr-FR`, `de-DE`, `pt-BR`, `zh-CN`, `zh-TW`, `hi-IN`, `ar-SA`, `ru-RU`, `ja-JP`, `ko-KR`, `it-IT`, `id-ID`, `bn-BD`, `ur-PK`).
- Las banderas son SVG incrustados (sin imágenes externas). Cada idioma usa la bandera de su país principal: China para el chino simplificado, Taiwán para el tradicional, Brasil para el portugués, Pakistán para el urdu, Bangladés para el bengalí.
- Los módulos de `js/core/` usan el mismo diccionario, así que sus pruebas en Node cubren las traducciones.

## Consecuencias

- Positivo: añadir un texto es agregar la clave en los dieciséis diccionarios (el español es la clave). `npm test` falla si falta una clave o si un marcador `{n}` no coincide.
- Positivo: una clave sin traducción nunca rompe la interfaz; se muestra en español.
- Positivo: `tests/i18n.test.js` comprueba que los diccionarios tengan exactamente las mismas claves, que los marcadores `{n}` coincidan, que solo el árabe y el urdu sean RTL y cómo se asigna el idioma del navegador.
- Positivo: `npm run test:idiomas` recorre los dieciséis idiomas en Chrome: busca textos en español visibles, comprueba la dirección, el teclado, que el menú quepa en 360 px y, con axe-core, la accesibilidad.
- Positivo: `npm run traducciones` exporta todos los textos a CSV para que los revisen personas hablantes nativas, y reimporta los cambios validando claves y marcadores.
- Positivo: añadir un idioma nuevo es crear su diccionario, agregarlo a `LANGS`, sumar su bandera y su configuración regional, y listarlo en `sw.js` y en `index.html`.
- Negativo: un texto que el código arma con partes sueltas (`"a" + variable`) no se traduce. Hay que escribirlo con `tr()`.
- Negativo: si dos textos en español distintos tienen la misma traducción (por ejemplo, «Cuadrado» y «Cuadrada» en inglés son «Square»), al volver al español el texto puede mostrar la primera de las dos claves. Es una limitación conocida: se resuelve dando a cada texto su propia traducción.
- Negativo: el observador agrega trabajo cada vez que cambia el DOM. Se pausa mientras se escribe para no reaccionar a sus propios cambios.
- Negativo: las traducciones nuevas se redactaron sin revisión de hablantes nativos. Están probadas en claves, marcadores y en el navegador (sin textos en español visibles), pero la calidad del texto debe revisarse.
- Negativo: la prueba de accesibilidad con axe-core solo corre donde esté instalado `axe-core` (en GitHub Actions sí). Si falla por una infracción grave, la prueba falla.
- Pendiente: revisión de las traducciones por hablantes nativos, empezando por el árabe, el urdu y el japonés.
