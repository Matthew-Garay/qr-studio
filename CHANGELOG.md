# Changelog

Todos los cambios notables de este proyecto se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

### Añadido

- Interfaz en inglés. El botón con la bandera (ES/EN) cambia el idioma y se recuerda en el navegador. Al entrar por primera vez se usa el idioma del navegador. Ver [ADR 0005](docs/adr/0005-interfaz-bilingue.md).

### Cambiado

- La caché de la app sin conexión pasa a `qr-studio-v7` y guarda `js/i18n.js`.
- El README se reorganiza con insignias, capturas y un resumen de funciones.

### Corregido

- Al cambiar a inglés, los avisos de legibilidad y el resumen se quedaban en español. Ahora se vuelven a componer.
- Si la página arranca en inglés, el resumen y el margen se muestran en inglés desde el inicio.
- El título y la descripción de la página (pestaña y buscadores) se traducen.
- Los botones de la barra no se parten en dos líneas en inglés.

## [2.1.0] - 2026-12-03

### Añadido

- Parámetros UTM opcionales en el tipo Enlace (`utm_source`, `utm_medium`, `utm_campaign`) para medir de dónde llegan las visitas.
- Plantillas de tamaño en la hoja para imprimir: etiqueta de 2 cm, tarjeta de 3 cm, mesa de 5 cm y cartel de 10 cm.
- Pegado desde Excel o Google Sheets en el lote: una fila por código, con la primera columna como nombre si se marca la casilla.
- Documentación del proyecto: arquitectura, decisiones de diseño (ADR), solución de problemas y guía de contribución.
- Plantillas de issues y de pull request.
- Dependabot para mantener actualizadas las acciones de CI.
- Política de seguridad (`SECURITY.md`) con reporte privado de vulnerabilidades.
- Créditos de licencia de las librerías y la fuente incluidas.

### Corregido

- En el lote, al pegar celdas separadas por tabulaciones sin marcar la casilla de nombres, la fila completa se usaba como contenido del código. Ahora se usa solo la primera columna.

### Técnico

- Caché del service worker actualizada a `qr-studio-v5` para que las instalaciones existentes reciban los cambios.

## [2.0.0] - 2026-11-23

### Añadido

- Generador con 12 tipos de contenido: enlace, texto, Wi-Fi, contacto (vCard), correo, SMS, llamada, WhatsApp, ubicación, evento, redes y cripto.
- Diseño: 8 estilos listos, formas de módulo, marcos y centros de esquina, colores lisos, degradados y fondo transparente.
- Selector de color propio con HEX, RGB, HSL, cuentagotas y colores recientes.
- Logo propio o uno de los 14 incluidos, con colores sugeridos a partir de la imagen.
- Comprobaciones de legibilidad con un lector real (jsQR) y tamaño mínimo de impresión.
- Exportación a PNG, JPG, WebP, SVG y PDF.
- Lector de códigos desde archivo o cámara.
- Hoja para imprimir en A4 o Carta con marcas de corte.
- Biblioteca de códigos (importar y exportar en JSON), mis estilos y enlace del diseño.
- Generación en lote desde una lista o un CSV, con descarga en ZIP.
- Deshacer y rehacer, atajos de teclado y tema claro y oscuro.
- Funcionamiento sin conexión e instalación como app.

### Corregido

- La generación usa la API de qr-code-styling 1.9.2 y las librerías se incluyen en el proyecto (sin depender de una CDN).

[Sin publicar]: https://github.com/Matthew-Garay/qr-studio/compare/v2.1.0...HEAD
[2.1.0]: https://github.com/Matthew-Garay/qr-studio/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/Matthew-Garay/qr-studio/releases/tag/v2.0.0
