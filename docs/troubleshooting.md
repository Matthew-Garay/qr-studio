# Solución de problemas

## El código no se lee con el teléfono

- Revisa el panel «¿Se podrá escanear?». Cada aviso trae un botón para corregirlo.
- Sube la corrección de errores (H si lleva logo) y reduce el logo.
- Deja un margen de 4 módulos alrededor, sobre todo sobre fotos.
- Imprime al tamaño mínimo que indica el aviso o más grande.
- Prueba siempre con tu teléfono antes de imprimir muchas copias.

## La biblioteca no guarda más códigos

El navegador tiene un límite de almacenamiento local (normalmente unos 5 MB). Verás el aviso «El navegador no tiene más espacio». Borra códigos que no uses o exporta la biblioteca en JSON.

## La cámara no funciona en la pantalla de lectura

- Acepta el permiso de cámara en el navegador. Si lo rechazaste, actívalo en la configuración del sitio.
- La cámara solo funciona en una dirección segura: `https://` (por ejemplo, la página publicada) o `http://localhost`. Si abriste el archivo con doble clic, usa una foto en su lugar o sirve la carpeta con `npm start`.
- Si no hay cámara disponible, sube una foto del código.

## El navegador no crea WebP

Algunos navegadores no crean WebP. La app descarga PNG y lo indica en un aviso.

## El PDF no se descarga

La librería del PDF se carga al abrir la página. Si aparece «El módulo de PDF aún se está cargando», espera un momento e inténtalo de nuevo.

## La app instalada no muestra la última versión

El service worker guarda la app en caché. Recarga la página una vez (Ctrl+F5 si sigue igual). La versión nueva se activa en cuanto se carga la página.

## Pegar desde Excel o Google Sheets en el lote

Pega las celdas tal cual. Si marcas «La primera columna es el nombre del archivo», la primera columna es el nombre y la segunda el contenido. Si no, se usa solo la primera columna como contenido.

## Las pruebas de Chrome no arrancan

`npm run test:e2e` necesita Chrome. Si no está en una ruta habitual, define la variable `CHROME_PATH` con la ruta del ejecutable. Antes instala la dependencia con `npm install --no-save --no-package-lock puppeteer-core@23.11.1`.
