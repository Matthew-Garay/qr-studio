# Prueba con teléfonos reales

Antes de publicar una versión, crea un código de cada tipo en QR Studio y léelo con la **cámara del sistema**,
sin instalar nada:

- **iPhone**: app Cámara (iOS 17 o posterior).
- **Android**: app Cámara o Google Lens.

Marca ✔ si pasa lo esperado y anota el modelo si falla.

| Tipo | Contenido de prueba | iPhone: qué debe pasar | Android: qué debe pasar | ✔ iPhone | ✔ Android |
|------|--------------------|------------------------|-------------------------|:--------:|:---------:|
| Enlace | `ejemplo.com/menu` | Ofrece abrir la página en Safari | Ofrece abrir la página en el navegador | | |
| Texto | `Hola, señor Núñez 👋` | Muestra el texto con acentos y emoji | Muestra el texto con acentos y emoji | | |
| Wi-Fi | Red `Casa; 2`, WPA, contraseña `a:b\c` | «Conectarse a la red Casa; 2» y conecta | «Conectarse a la red» y conecta | | |
| Contacto | Nombre, empresa, celular, correo, dirección | Abre la ficha y permite guardarla | Abre la ficha y permite guardarla | | |
| Correo | Para, asunto y mensaje | Abre Mail con todo rellenado | Abre la app de correo con todo rellenado | | |
| SMS | Número y mensaje | Abre Mensajes con número y texto | Abre Mensajes con número y texto | | |
| Llamada | `+52 55 1234 5678` | Ofrece llamar al número | Ofrece llamar al número | | |
| WhatsApp | Número con código de país y mensaje | Abre el chat con el mensaje | Abre el chat con el mensaje | | |
| Ubicación | `19.4326, -99.1332` | Abre el punto en Google Maps (app o web) | Abre el punto en Google Maps | | |
| Evento | Con hora de inicio y sin fin | «Añadir al calendario», dura 1 h | «Añadir al calendario», dura 1 h | | |
| Redes | Instagram `@tunegocio` | Abre el perfil | Abre el perfil | | |
| Cripto | Bitcoin con cantidad | Abre la billetera si hay una instalada; si no, muestra el texto | Igual que en iPhone | | |

También prueba al menos un diseño de cada tipo especial: degradado de varios colores, imagen de fondo,
módulos al 60 %, colores invertidos y un marco con texto.
