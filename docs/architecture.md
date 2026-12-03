# Arquitectura

_Última revisión: 2026-12-03. Describe la versión 2.3.0._

## Contexto y objetivos

QR Studio genera, diseña, lee y exporta códigos QR en el navegador, sin cuenta y sin servidor.

**Objetivos**

- Privacidad: lo que el usuario escribe no sale de su equipo.
- Funcionamiento sin conexión una vez cargado.
- Sin compilación ni dependencias externas en tiempo de ejecución: son archivos estáticos.
- Lógica de formatos probada con Node; interfaz probada en Chrome.

**No objetivos**

- Códigos dinámicos (cambiar el destino después de imprimir).
- Estadísticas de escaneos o cualquier seguimiento.
- Cuentas de usuario o sincronización entre equipos.

Ver [ADR 0001](adr/0001-sin-servidor.md).

## Componentes

| Archivo | Responsabilidad |
| ------- | --------------- |
| `index.html` | Estructura de la interfaz |
| `css/style.css` | Estilos, tema claro y oscuro |
| `js/boot.js` | Arranque: tema, política de seguridad (CSP) y manifiesto |
| `js/app.js` | Estado del documento, deshacer y rehacer, formularios, exportar, biblioteca y lote |
| `js/extras.js` | Lector de códigos, hoja para imprimir, mis estilos, colores del logo, enlace del diseño e instalación |
| `js/colorpicker.js` | Selector de color |
| `js/render.js` | Compone el código, el fondo y el marco como SVG; rasteriza y comprueba la lectura |
| `js/icons.js` | Iconos de la interfaz y los 14 logos incluidos |
| `js/font-data.js` | Fuente de los marcos incrustada en base64, generada desde `fonts/` |
| `js/core/*.js` | Lógica sin interfaz: codificación, comprobaciones, color, lote, ZIP, hoja, enlaces y lectura |
| `js/vendor/*.js` | Librerías de terceros (ver [ADR 0002](adr/0002-librerias-incluidas.md)) |
| `sw.js` | Service worker: caché de la app para funcionar sin conexión |
| `manifest.webmanifest` | Datos para instalar la app |
| `netlify.toml`, `vercel.json` | Cabeceras de seguridad y de caché para el despliegue |

Los módulos de `js/core/` no tocan el DOM. Se cargan en el navegador como globales (`window.QRS`) y en Node como módulos CommonJS, así las mismas funciones se usan en la app y en las pruebas.

## Flujo de datos

```text
formulario (app.js)
   │
   ▼
core/encode.js  build(tipo, campos) → texto del código o errores
   │
   ▼
render.js       compose(diseño, texto) → SVG
   │             ├─ checks.js   avisos de legibilidad
   │             └─ verify()    lectura de prueba con jsQR
   ▼
vista previa ──► exportar: rasterize → PNG / JPG / WebP,
                 SVG, PDF (jsPDF), ZIP (zip.js) para el lote
```

Cada cambio del diseño pasa por el historial de deshacer (`app.js`), así que Ctrl+Z revierte cualquier edición.

## Estado y almacenamiento

Todo se guarda en `localStorage` del navegador:

| Clave | Contenido |
| ----- | --------- |
| `qrstudio.trabajo.v2` | Último documento abierto |
| `qrstudio.preferencias.v2` | Preferencias de la interfaz |
| `qrstudio.biblioteca.v2` | Códigos guardados (con miniatura) |
| `qrstudio.tema` | Tema claro u oscuro |
| `qrstudio.estilos.v1` | Estilos guardados en «Mis estilos» |
| `qrstudio.colores.v1` | Colores recientes del selector |
| `qrstudio.formatoColor` | Formato preferido del selector (HEX, RGB o HSL) |

El límite lo fija el navegador (normalmente unos 5 MB). Si se llena, la app lo indica y sugiere exportar la biblioteca.

## Seguridad

- **Política de seguridad de contenido (CSP)**: `default-src 'self'` y `script-src 'self'`, aplicada en las cabeceras de Netlify y Vercel y, como respaldo, con una etiqueta `<meta>` que inserta `boot.js`.
- **Sin llamadas de red**: el código no usa `fetch` ni peticiones a terceros. Las únicas peticiones son a los archivos del propio sitio.
- **Cámara**: se pide permiso al usuario y solo se usa en la pantalla de lectura.
- **Enlace del diseño**: el diseño va en el fragmento `#` de la URL, que el navegador no envía al servidor.

Ver [SECURITY.md](../SECURITY.md).

## Pruebas

| Tipo | Qué cubre | Cómo se ejecuta |
| ---- | --------- | --------------- |
| Unitarias (`tests/*.test.js`) | Codificación de los 12 tipos, UTM, lote y pegado desde hoja, comprobaciones de legibilidad, color, ZIP, hoja de impresión, enlaces y limpieza de diseños importados | `npm test` |
| Navegador (`tests/e2e/browser.js`) | 10 tamaños de pantalla, lectura de los 12 tipos, selector de color, descargas, enlaces de entrada, seguridad y consola sin errores | `npm run test:e2e` con Chrome |

GitHub Actions ejecuta las dos en cada push (`.github/workflows/pruebas.yml`). Netlify ejecuta `npm test` antes de publicar.

## Limitaciones conocidas

- Los textos de la interfaz están en dieciséis idiomas (español, inglés, francés, alemán, portugués, chino simplificado y tradicional, hindi, árabe, ruso, japonés, coreano, italiano, indonesio, bengalí y urdu). Un texto sin traducción se muestra en español. Ver [ADR 0005](adr/0005-interfaz-multilingue.md).
- `js/app.js` concentra gran parte de la lógica de la interfaz (unas 1.500 líneas). Dividirlo es un trabajo pendiente.
- La lectura de prueba usa jsQR. Los teléfonos leen más que este lector, así que el resultado es una advertencia, no una garantía.
- El enlace del diseño no incluye las imágenes subidas como logo, porque no caben en una URL.
