# ADR 0001: Sin servidor, sin cuentas y sin seguimiento

- **Estado:** Aceptada
- **Fecha:** 2026-12-03

## Contexto

Muchos generadores de QR guardan los datos en un servidor o ofrecen códigos dinámicos y estadísticas. Eso exige cuentas, base de datos y acceso de los datos de terceros.

## Decisión

La aplicación es un sitio estático que se ejecuta por completo en el navegador. No hay cuentas, base de datos ni analítica.

## Consecuencias

- Positivo: el contenido de los códigos (Wi-Fi, contactos, direcciones) no sale del equipo.
- Positivo: el sitio se puede alojar en cualquier hosting estático y funciona sin conexión.
- Negativo: no hay códigos dinámicos ni estadísticas de escaneos. Son funciones de otro producto.
- Negativo: los diseños no se sincronizan entre equipos; el usuario debe exportar su biblioteca en JSON.
