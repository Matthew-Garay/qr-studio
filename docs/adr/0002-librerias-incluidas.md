# ADR 0002: Librerías incluidas en el proyecto, sin CDN

- **Estado:** Aceptada
- **Fecha:** 2026-12-03

## Contexto

La app necesita tres librerías (dibujo del QR, lectura de prueba y PDF) y una fuente. Cargarlas desde una CDN rompería el funcionamiento sin conexión y obligaría a permitir más dominios en la política de seguridad.

## Decisión

Las librerías están en `js/vendor/` y la fuente en `fonts/`. Se cargan desde el propio sitio.

| Componente | Versión | Licencia |
| ---------- | ------- | -------- |
| qr-code-styling | 1.9.2 | MIT |
| jsQR | 1.4.0 (según el README; el archivo no indica la versión) | Apache-2.0 |
| jsPDF | 2.5.2 | MIT |
| Bricolage Grotesque | variable (`bricolage-latin-wght.woff2`) | SIL OFL 1.1 |

## Consecuencias

- Positivo: funciona sin conexión y la CSP solo permite `'self'`.
- Negativo: las actualizaciones son manuales. Hay que revisar las notas de cada versión antes de reemplazar un archivo en `js/vendor/`.
- Negativo: el repositorio pesa más. Es el costo de no depender de un tercero en tiempo de ejecución.
