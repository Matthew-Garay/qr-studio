# Política de seguridad

## Versiones compatibles

Solo recibe correcciones la última versión publicada y la rama `main`.

## Cómo reportar una vulnerabilidad

No abras un issue público. Usa el reporte privado de GitHub:
**Security → Report a vulnerability** en este repositorio.

Incluye: archivo y línea afectados, pasos para reproducirlo, impacto y, si lo tienes, una propuesta de corrección.

Plazo de respuesta: confirmación en 7 días y corrección o plan en 30 días.

## Alcance

QR Studio es un sitio estático que funciona en el navegador. Nada de lo que escribes se envía a un servidor, y la página aplica una política de seguridad de contenido (CSP) que solo permite scripts del propio sitio.

Dentro del alcance:

- Ejecución de código (XSS) a través de datos importados, como un diseño, un archivo de biblioteca o un CSV.
- Formas de eludir la política de seguridad de contenido o las cabeceras de `netlify.toml` y `vercel.json`.
- Fugas de datos del usuario hacia terceros.

Fuera del alcance:

- Problemas de los lectores de QR o de los escáneres de terceros.
- Uso indebido de los códigos generados (por ejemplo, phishing con un enlace).
