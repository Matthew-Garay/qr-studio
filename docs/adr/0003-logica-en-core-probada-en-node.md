# ADR 0003: La lógica de formatos vive en `js/core/` y se prueba en Node

- **Estado:** Aceptada
- **Fecha:** 2026-12-03

## Contexto

La mayoría de los errores de un generador de QR están en los formatos (escapado de Wi-Fi, fechas de eventos, coordenadas, URL). Probarlos en el navegador es lento y frágil.

## Decisión

Codificación, comprobaciones, color, lote, ZIP, hoja de impresión y enlaces son funciones puras en `js/core/`, sin acceso al DOM. Tienen pruebas con `node --test`. La interfaz solo las llama.

## Consecuencias

- Positivo: `npm test` corre en segundos y cubre las reglas de cada formato.
- Positivo: un cambio de formato no puede romper la interfaz sin que lo detecte una prueba.
- Negativo: los mensajes de error de `encode.js` están en español dentro de la lógica; cambiar el idioma requiere tocar esos archivos.
