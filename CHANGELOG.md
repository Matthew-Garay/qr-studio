# Changelog

Todos los cambios notables de este proyecto se documentan aquí.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el proyecto usa [Versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

## [2.5.0] - 2026-12-29

### Añadido

- Integradas las mejoras de diseño y exportación de la rama `mejoras-2.1`: degradados de hasta 5 colores, color por esquina, tamaño de módulo, imagen de fondo, logo con recorte y placa, marcos nuevos con subtítulo, icono y seis fuentes, unidades cm/mm/in con ppp, PDF con sangrado, EPS y lote desde CSV con columnas.
- Los textos de las funciones nuevas están traducidos a los dieciséis idiomas, también los mensajes con datos (filas del lote, colores del degradado, red y contraseña de la tarjeta Wi-Fi).
- La plantilla CSV del lote sale en el idioma de la interfaz, y las columnas se reconocen en español o en ese idioma.
- Prueba que impide textos sin traducir: cada texto de `index.html` y de la interfaz debe estar en los diccionarios.

### Corregido

- Acabado de la interfaz: el aviso «Falta un dato» va en una tarjeta legible, las muestras de color oscuras se ven en el tema oscuro, «Sin fondo» ya no se parte en dos líneas, las flechas de las secciones están alineadas, en el móvil los botones de descarga no dejan uno suelto y se ve el nombre de la app.
- Textos que se quedaban en español en todos los idiomas: «Ángulo», «Para» del correo, «Carta», los consejos de la ayuda y las etiquetas accesibles de los colores, iconos y biblioteca.
- Las frases propuestas del marco («Escanéame», «Ver menú»…) se guardan y cambian en el idioma de la interfaz.
- Las plantillas de tamaño de la hoja de impresión respetan la unidad elegida (cm, mm o in).
- Contraste de las etiquetas de medidas bajo la vista previa (axe-core marcaba infracciones en español, árabe y chino tradicional).
- La prueba de accesibilidad carga axe-core como archivo externo, porque la política de seguridad de la app bloquea los scripts en línea.

### Cambiado

- Caché sin conexión `qr-studio-v13`, que también guarda el icono de Apple.

## [2.4.0] - 2026-12-03

### Añadido

- Seis idiomas más, hasta dieciséis: chino tradicional (`zh-TW`), coreano, italiano, indonesio, bengalí y urdu. El urdu se escribe de derecha a izquierda, como el árabe.
- El chino tradicional se elige solo cuando el navegador lo pide (`zh-TW`, `zh-HK` o `zh-Hant`).
- Prueba de idiomas en Chrome (`npm run test:idiomas`): recorre los dieciséis idiomas con el menú real, busca textos en español sin traducir, comprueba la dirección del texto, el teclado, que el menú quepa en 360 px y la accesibilidad con axe-core.
- Herramienta de traducciones (`npm run traducciones`): exporta todos los textos a CSV para revisarlos en una hoja de cálculo y los importa de vuelta validando claves y marcadores. Plantilla de issue «Revisión de traducción».
- Demo animada en el README (`docs/img/demo.gif`) y versión en inglés (`README.en.md`).
- Código de conducta (`CODE_OF_CONDUCT.md`) e insignia del estado de las pruebas en el README.

### Cambiado

- El menú de idiomas tiene altura máxima con desplazamiento, para que quepan los dieciséis idiomas en pantallas bajas.
- Caché sin conexión `qr-studio-v10`, con los diccionarios nuevos.
- Las pruebas de la CI instalan axe-core y ejecutan la prueba de idiomas en Chrome.

## [2.3.0] - 2026-12-03

### Añadido

- Interfaz en diez idiomas: además de inglés, español, francés y alemán (los del instalador de Microsoft Office), ahora están portugués (Brasil), chino simplificado, hindi, árabe, ruso y japonés. Ver [ADR 0005](docs/adr/0005-interfaz-multilingue.md).
- El árabe se muestra de derecha a izquierda: el diseño y el menú se invierten.
- Las fechas usan la configuración regional de cada idioma.
- El selector de idioma es un menú desplegable con la bandera y el nombre de cada idioma, y se maneja con teclado (flechas, Inicio, Fin y Escape).

### Cambiado

- El botón de idioma ya no cambia al siguiente idioma en orden: abre el menú para elegir uno.
- Caché sin conexión `qr-studio-v9`, con los diccionarios nuevos.

### Corregido

- En el menú «Más opciones» de pantallas estrechas, pulsar el selector de idioma cerraba el menú antes de poder elegir.

## [2.2.0] - 2026-12-03

### Añadido

- Interfaz en cuatro idiomas, los mismos que el instalador de Microsoft Office: inglés, español, francés y alemán. El botón con la bandera (EN, ES, FR, DE) cambia el idioma en orden y se recuerda en el navegador. Al entrar por primera vez se usa el idioma del navegador si está disponible, o inglés en otro caso. Ver [ADR 0005](docs/adr/0005-interfaz-multilingue.md).
- Bandera de México para el español, con el mismo diseño que el instalador de Office.
- Fechas de la biblioteca en el formato del idioma activo.

### Cambiado

- La caché de la app sin conexión pasa a `qr-studio-v8` y guarda los diccionarios de idioma.
- El README se reorganiza con insignias, capturas y un resumen de funciones.

### Corregido

- Al cambiar de idioma, los avisos de legibilidad y el resumen se quedaban en el idioma anterior. Ahora se vuelven a componer.
- Si la página arranca en otro idioma, el resumen y el margen se muestran en ese idioma desde el inicio.
- El título y la descripción de la página (pestaña y buscadores) se traducen.
- Los textos de ejemplo dentro de los campos (por ejemplo, «verano-2026») se traducen.
- Los botones de la barra no se parten en dos líneas en inglés.
- En escritorio, el botón de idioma ocupaba todo el ancho de la barra por una regla pensada para el menú móvil.
- En tabletas (768 px) la barra se desbordaba horizontalmente. Ya no.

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

[Sin publicar]: https://github.com/Matthew-Garay/qr-studio/compare/v2.5.0...HEAD
[2.5.0]: https://github.com/Matthew-Garay/qr-studio/compare/v2.4.0...v2.5.0
[2.4.0]: https://github.com/Matthew-Garay/qr-studio/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/Matthew-Garay/qr-studio/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/Matthew-Garay/qr-studio/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/Matthew-Garay/qr-studio/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/Matthew-Garay/qr-studio/releases/tag/v2.0.0
