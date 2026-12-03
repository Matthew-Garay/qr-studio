# ADR 0005: Interfaz en español e inglés con diccionario

- **Estado:** Aceptada (reemplaza al ADR 0004)
- **Fecha:** 2026-12-03

## Contexto
La interfaz solo estaba en español. Para llegar a más personas se pidió una versión en inglés con un selector de idioma (bandera).

Traducir cada texto cambiando las llamadas en el código sería un refactor grande. Además, los mensajes armados por concatenación (por ejemplo, `"Corrección " + ecc`) no se pueden traducir por texto exacto.

## Decisión
- El idioma se guarda en `js/i18n.js`. Las claves del diccionario son el texto en español (estilo gettext). Si una clave no tiene traducción, se muestra en español.
- Los mensajes con valores usan `tr("Corrección {0}, margen {1}", ecc, margen)`, con marcadores numerados.
- Para los textos que ya están en el DOM (HTML y los que se crean después), un observador de mutaciones traduce el texto y los atributos `placeholder`, `title`, `aria-label`, `alt` y `aria-valuetext` según el idioma activo.
- El idioma inicial sale de `navigator.language` (inglés si empieza con `en`, español en otro caso) y se recuerda en `localStorage` con la clave `qrstudio.idioma`.
- Los módulos de `js/core/` usan el mismo diccionario, así que sus pruebas en Node cubren las traducciones.

## Consecuencias
- Positivo: añadir un texto nuevo es agregar una clave en `EN` (y usar `tr()` si tiene valores).
- Positivo: una clave sin traducción nunca rompe la interfaz; simplemente queda en español.
- Negativo: un texto que el código arma con partes sueltas (por ejemplo, `"a" + variable`) no se traduce. Hay que escribirlo con `tr()`.
- Negativo: el observador agrega trabajo cada vez que cambia el DOM. Se pausa mientras se escribe para no reaccionar a sus propios cambios.
- Pendiente: revisar en el navegador todos los diálogos (lote, hoja, lectura, ayuda, biblioteca) para encontrar textos sin traducir.
