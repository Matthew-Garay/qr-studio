# ADR 0004: La interfaz está solo en español por ahora

- **Estado:** Reemplazada por el [ADR 0005](0005-interfaz-multilingue.md)
- **Fecha:** 2026-12-03

## Contexto

La interfaz, los mensajes de error y los avisos de legibilidad están escritos en español directamente en el código. Hay unos 120 textos en `index.html` y más de 200 mensajes en el JavaScript, además de formularios definidos en `encode.js` y mensajes armados por concatenación (por ejemplo, «Corrección » + nivel).

## Decisión

Mantener la interfaz en español. Una traducción a medias mezclaría idiomas, que es peor que no tenerla.

## Consecuencias

- Positivo: no hay mezcla de idiomas y el código es directo de leer.
- Negativo: añadir inglés requiere sacar cada texto a un diccionario de claves y cambiar las llamadas en `app.js`, `extras.js`, `encode.js` y `core/checks.js`.
- Plan: hacerlo como un cambio propio, con pruebas de que cada clave existe en ambos idiomas.
