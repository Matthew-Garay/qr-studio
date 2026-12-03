# Changelog

Todos los cambios notables de este proyecto se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

### Añadido
- Dependabot para mantener actualizadas las acciones de CI.
- Política de seguridad (`SECURITY.md`) y este changelog.
- Créditos de licencia de las librerías y la fuente incluidas.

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
