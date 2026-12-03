// QR Studio — idioma de la interfaz (español por defecto, inglés disponible).
// Las claves del diccionario son el texto en español: si una clave no tiene
// traducción, se muestra en español. Ver docs/adr/0005-interfaz-bilingue.md.
(function (root, factory) {
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.QRS = root.QRS || {}; root.QRS.i18n = api; }
})(typeof self !== "undefined" ? self : this, function (root) {
  "use strict";

  // ---------------------------------------------------------------- diccionario
  // Clave (español) -> texto en inglés. Los marcadores {0}, {1}… son valores de t().
  const EN = {
    // Unidades y campos de la hoja, el enlace y el resto de la barra
    " módulos": " modules",
    "Hoja para imprimir": "Print sheet",
    "Origen (utm_source)": "Source (utm_source)",
    "Medio (utm_medium)": "Medium (utm_medium)",
    "Campaña (utm_campaign)": "Campaign (utm_campaign)",
    "Opcional: para saber de dónde llega la visita en tu analítica.": "Optional: to see where visits come from in your analytics.",
    // Título y descripción de la página (pestaña y buscadores)
    "QR Studio: generador de códigos QR personalizados y gratis": "QR Studio: free custom QR code generator",
    "Crea códigos QR personalizados gratis: enlaces, Wi-Fi, contactos, WhatsApp, eventos y más. Colores, degradados, logo, marcos, prueba de lectura y descarga en PNG, SVG y PDF. Sin registro y sin conexión: tus datos no salen de tu equipo.": "Create free custom QR codes: links, Wi-Fi, contacts, WhatsApp, events and more. Colors, gradients, logo, frames, reading test and download as PNG, SVG and PDF. No sign-up, works offline: your data never leaves your device.",
    // Cabecera y barra de herramientas
    "Biblioteca": "Library",
    "Leer QR": "Read QR",
    "Lote": "Batch",
    "Instalar app": "Install app",
    "Cambiar entre tema claro y oscuro": "Switch between light and dark theme",
    "Tema claro u oscuro": "Light or dark theme",
    "Cambiar a tema claro": "Switch to light theme",
    "Cambiar a tema oscuro": "Switch to dark theme",
    "Tema claro": "Light theme",
    "Tema oscuro": "Dark theme",
    "códigos guardados": "saved codes",
    "Deshacer": "Undo",
    "Rehacer": "Redo",
    "Deshacer (Ctrl+Z)": "Undo (Ctrl+Z)",
    "Rehacer (Ctrl+Y)": "Redo (Ctrl+Y)",
    "Ayuda (?)": "Help (?)",
    "Ayuda y atajos": "Help and shortcuts",
    "Atajos de teclado y ayuda": "Keyboard shortcuts and help",
    "Atajos y consejos": "Shortcuts and tips",
    "Abrir esta ayuda": "Open this help",
    "Abrir la paleta": "Open the palette",
    "Abrir enlace": "Open link",
    "Saltar al editor": "Skip to editor",
    "QR Studio": "QR Studio",
    "QR Studio, inicio": "QR Studio, home",
    "Ctrl": "Ctrl",
    "Escape": "Escape",
    "Enter": "Enter",
    "Tab": "Tab",
    "Vista previa y descarga": "Preview and download",
    "Vista previa de la hoja": "Sheet preview",

    // Contenido
    "Enlace": "Link",
    "Texto": "Text",
    "Contacto": "Contact",
    "Correo": "Email",
    "Llamada": "Call",
    "Ubicación": "Location",
    "Evento": "Event",
    "Redes": "Social",
    "Cripto": "Crypto",
    "Abre una página web": "Opens a web page",
    "Muestra un texto": "Shows a text",
    "Conecta a una red sin escribir la contraseña": "Connects to a network without typing the password",
    "Guarda tus datos en la agenda": "Saves your details to contacts",
    "Abre un correo ya escrito": "Opens an email already written",
    "Prepara un mensaje de texto": "Prepares a text message",
    "Marca un número": "Dials a number",
    "Abre un chat con mensaje inicial": "Opens a chat with an initial message",
    "Abre un punto en el mapa": "Opens a point on the map",
    "Agrega una fecha al calendario": "Adds a date to the calendar",
    "Lleva a tu perfil": "Takes to your profile",
    "Paga aquí": "Pay here",
    "Recibe un pago a tu billetera": "Receive a payment in your wallet",
    "Dirección web": "Web address",
    "Lo que verá la persona al escanear": "What the person will see when scanning",
    "Como aparece en el teléfono": "As it appears on the phone",
    "Nombre de la red": "Network name",
    "Seguridad": "Security",
    "WPA, WPA2 o WPA3": "WPA, WPA2 or WPA3",
    "WEP (antigua)": "WEP (old)",
    "Sin contraseña": "No password",
    "Contraseña": "Password",
    "La red está oculta": "The network is hidden",
    "Nombre": "Name",
    "Apellidos": "Last name",
    "Empresa": "Company",
    "Puesto": "Job title",
    "Teléfono de oficina": "Office phone",
    "Celular": "Mobile",
    "Sitio web": "Website",
    "Calle y número": "Street and number",
    "Ciudad": "City",
    "Código postal": "Postal code",
    "País": "Country",
    "Nota": "Note",
    "Asunto": "Subject",
    "Mensaje": "Message",
    "Mensaje inicial": "Initial message",
    "Número": "Number",
    "Número con código de país": "Number with country code",
    "Sin el 00 ni el +. México empieza con 52, España con 34.": "Without 00 or +. Mexico starts with 52, Spain with 34.",
    "Pega un enlace de Google Maps": "Paste a Google Maps link",
    "Opcional: rellena las coordenadas solo": "Optional: fills in the coordinates by itself",
    "También sirve escribir «19.4326, -99.1332».": "You can also type «19.4326, -99.1332».",
    "Abrir con": "Open with",
    "Google Maps (funciona en cualquier teléfono)": "Google Maps (works on any phone)",
    "La app de mapas del teléfono (geo:)": "The phone's map app (geo:)",
    "Latitud": "Latitude",
    "Longitud": "Longitude",
    "Nombre del evento": "Event name",
    "Descripción": "Description",
    "Empieza": "Starts",
    "Termina": "Ends",
    "Dura todo el día": "Lasts all day",
    "Lugar": "Place",
    "Ponle nombre al evento.": "Give the event a name.",
    "Red social": "Social network",
    "Usuario o enlace del perfil": "Username or profile link",
    "Dirección de la billetera": "Wallet address",
    "Pega la dirección completa de la billetera.": "Paste the full wallet address.",
    "Moneda": "Currency",
    "Cantidad (opcional)": "Amount (optional)",
    "Concepto (opcional)": "Description (optional)",
    "Mismo color que los módulos": "Same color as the modules",
    "Hoja": "Sheet",
    "Mostrar": "Show",
    "Ocultar": "Hide",
    "Elegir": "Choose",
    "Cambiar nombre": "Rename",
    "Borrar": "Delete",
    "Guardar": "Save",
    "Guardar cambios": "Save changes",
    "Guardar como nuevo": "Save as new",
    "Guardar en la biblioteca": "Save to library",
    "Cancelar": "Cancel",
    "Cerrar": "Close",
    "Cuadrado": "Square",
    "Cuadrados": "Squares",
    "Redondeado": "Rounded",
    "Redondeados": "Rounded",
    "Muy redondeados": "Very rounded",
    "Elegantes": "Classy",
    "Elegantes suaves": "Soft classy",
    "Círculo": "Circle",
    "Puntos": "Dots",
    "Suave": "Soft",
    "Hoja (forma)": "Leaf",
    "Ninguno": "None",
    "Sin marco": "No frame",
    "Globo": "Bubble",
    "Visor": "Viewfinder",
    "Borde": "Border",
    "Etiqueta arriba": "Label on top",
    "Etiqueta abajo": "Label at bottom",
    "Icono": "Icon",
    "Imagen": "Image",
    "Usar icono {0}": "Use icon {0}",
    "Usar {0} en los módulos": "Use {0} for the modules",
    "Usar {0}": "Use {0}",

    // Diseño
    "Diseño del código": "Code design",
    "Estilos listos": "Ready-made styles",
    "Clásico": "Classic",
    "Tinta": "Ink",
    "Océano": "Ocean",
    "Bosque": "Forest",
    "Atardecer": "Sunset",
    "Forma": "Shape",
    "Cuadrada": "Square",
    "Circular": "Circular",
    "Silueta": "Silhouette",
    "Silueta del código": "Code silhouette",
    "Módulos": "Modules",
    "Esquinas": "Corners",
    "Marco de las esquinas": "Corner frame",
    "Centro de las esquinas": "Corner center",
    "Esquinas del fondo": "Background corners",
    "Color": "Color",
    "Liso": "Solid",
    "Degradado": "Gradient",
    "Radial": "Radial",
    "Relleno de los módulos": "Module fill",
    "Relleno del fondo": "Background fill",
    "Fondo": "Background",
    "Sin fondo": "No background",
    "Intercambiar módulos y fondo": "Swap modules and background",
    "Combinaciones": "Combinations",
    "Ajustes técnicos": "Technical settings",
    "Nivel de corrección de errores": "Error correction level",
    "Corrección de errores": "Error correction",
    "Margen libre": "Quiet zone",
    "Marco y texto": "Frame and text",
    "Restablecer el diseño": "Reset the design",
    "Más opciones": "More options",
    "Logo": "Logo",
    "Logo actual": "Current logo",
    "Quitar logo": "Remove logo",
    "Subir imagen": "Upload image",
    "Sube tu logo": "Upload your logo",
    "O usa un icono": "Or use an icon",
    "Pegar una imagen como logo": "Paste an image as logo",
    "Suelta la imagen para usarla como logo": "Drop the image to use it as logo",
    "Separación": "Spacing",
    "Despejar los módulos detrás del logo": "Clear the modules behind the logo",
    "Tamaño": "Size",
    "Ancho": "Width",
    "Colores de tu logo": "Your logo colors",
    "Formato del color": "Color format",
    "Básicos": "Basic",
    "Hexadecimal": "Hexadecimal",
    "#1E3A8A o rgb(30,58,138)": "#1E3A8A or rgb(30,58,138)",
    "Saturación y brillo. Usa las flechas para ajustar.": "Saturation and brightness. Use the arrow keys to adjust.",
    "Saturación": "Saturation",
    "Cuentagotas": "Eyedropper",
    "Cuentagotas: tomar un color de la pantalla": "Eyedropper: pick a color from the screen",
    "Antes y ahora": "Before and now",
    "Volver al color anterior": "Go back to the previous color",
    "Colores recientes": "Recent colors",
    "Contraste": "Contrast",
    "Usar negro sobre blanco": "Use black on white",
    "Usar {0} para los módulos": "Use {0} for the modules",
    "bueno": "good",
    "justo": "fair",
    "bajo": "low",
    "el fondo": "the background",
    "los módulos": "the modules",
    "el marco": "the frame",
    "el texto": "the text",
    "Saturación {0} %, brillo {1} %": "Saturation {0} %, brightness {1} %",
    "Contraste {0} ({1}:1) con {2}": "Contrast {0} ({1}:1) with {2}",
    "Formato": "Format",
    "Estilo": "Style",
    "Estilo {0}": "Style {0}",
    "Estilo {0} aplicado": "Style {0} applied",
    "Estilo «{0}» aplicado": "Style «{0}» applied",
    "Estilo borrado": "Style deleted",
    "Estilo guardado en «Mis estilos»": "Style saved to «My styles»",
    "Guardar el estilo actual": "Save the current style",
    "Mis estilos": "My styles",
    "Puedes guardar hasta 12 estilos. Borra alguno para guardar otro.": "You can save up to 12 styles. Delete one to save another.",
    "No hay espacio para guardar más estilos.": "There is no room to save more styles.",
    "Borrar estilo": "Delete style",
    "Mismo color": "Same color",

    // Exportar y compartir
    "Exportar": "Export",
    "Descargar": "Download",
    "Descargar PNG": "Download PNG",
    "Descargar PDF": "Download PDF",
    "Descargar ZIP": "Download ZIP",
    "Formato del archivo": "File format",
    "Tamaño PNG": "PNG size",
    "Copiar imagen": "Copy image",
    "Copiar texto": "Copy text",
    "Copiar enlace del diseño": "Copy design link",
    "Compartir": "Share",
    "Enlace copiado. Quien lo abra verá este diseño.": "Link copied. Anyone who opens it will see this design.",
    "Enlace copiado. El logo subido no viaja en el enlace.": "Link copied. The uploaded logo is not included in the link.",
    "Imagen copiada. Pégala donde quieras.": "Image copied. Paste it wherever you want.",
    "Texto copiado": "Text copied",
    "Tu navegador no permite copiar imágenes. Usa Descargar.": "Your browser cannot copy images. Use Download.",
    "No se pudo copiar el texto.": "The text could not be copied.",
    "No se pudo copiar. Usa Descargar.": "It could not be copied. Use Download.",
    "No se pudo compartir.": "It could not be shared.",
    "Editar en el estudio": "Edit in the studio",
    "Diseño abierto desde un enlace. Ctrl+Z para volver a lo anterior.": "Design opened from a link. Ctrl+Z to go back to the previous state.",
    "El enlace del diseño está incompleto.": "The design link is incomplete.",
    "El enlace no es válido.": "The link is not valid.",
    "Tu navegador no crea WebP; se descargó en PNG.": "Your browser cannot create WebP; it was downloaded as PNG.",
    "El navegador no pudo crear la imagen.": "The browser could not create the image.",
    "No se pudo crear la imagen.": "The image could not be created.",
    "No se pudo crear el archivo.": "The file could not be created.",
    "No se pudo crear la hoja.": "The sheet could not be created.",
    "No se pudo dibujar": "Could not draw",
    "No se pudo dibujar el código.": "The code could not be drawn.",
    "No se pudo guardar.": "It could not be saved.",
    "El contenido no cabe en un código QR. Acórtalo o baja la corrección de errores.": "The content does not fit in a QR code. Shorten it or lower the error correction.",
    "Completa los datos marcados para crear el código.": "Fill in the marked fields to create the code.",
    "Falta un dato": "Missing data",
    "Completa el formulario para ver el código.": "Fill in the form to see the code.",
    "Completa el contenido para probar la lectura.": "Fill in the content to test the reading.",
    "Todavía no hay contenido válido.": "There is no valid content yet.",
    "Este código tiene datos incompletos. Ábrelo para corregirlo.": "This code has incomplete data. Open it to fix it.",
    "Tipo de contenido desconocido.": "Unknown content type.",
    "Escribe el texto que mostrará el código.": "Write the text the code will show.",
    "Escribe la dirección que debe abrir el código.": "Write the address the code should open.",
    "No parece una dirección web. Ejemplo: tunegocio.com/menu": "This does not look like a web address. Example: example.com/menu",
    "Escribe a quién va el correo.": "Write who the email is for.",
    "Revisa el correo, por ejemplo hola@tunegocio.com": "Check the email, for example hello@example.com",
    "Revisa el correo, por ejemplo ana@correo.com": "Check the email, for example ana@mail.com",
    "Escribe el nombre de la red.": "Write the network name.",
    "Escribe la contraseña o elige «Sin contraseña».": "Write the password or choose «No password».",
    "Escribe el número que recibirá el mensaje.": "Write the number that will receive the message.",
    "Escribe el número al que se llamará.": "Write the number to call.",
    "Escribe el número completo, con código de país.": "Write the full number, with country code.",
    "Escribe el usuario o pega el enlace del perfil.": "Write the username or paste the profile link.",
    "Escribe al menos un nombre o una empresa.": "Write at least a name or a company.",
    "Elige cuándo empieza.": "Choose when it starts.",
    "Termina antes de empezar. Revisa la fecha.": "It ends before it starts. Check the date.",
    "La latitud va de -90 a 90.": "Latitude goes from -90 to 90.",
    "La longitud va de -180 a 180.": "Longitude goes from -180 to 180.",
    "La cantidad debe ser mayor que cero.": "The amount must be greater than zero.",
    "Ese archivo no es una imagen.": "That file is not an image.",
    "Ese archivo no es una imagen. Usa PNG, JPG, SVG o WebP.": "That file is not an image. Use PNG, JPG, SVG or WebP.",
    "No se pudo abrir la imagen.": "The image could not be opened.",
    "No se pudo abrir la imagen. Prueba con otro archivo.": "The image could not be opened. Try another file.",
    "La imagen pesa más de 15 MB. Usa una más ligera.": "The image is larger than 15 MB. Use a lighter one.",
    "No encontramos un código QR en la imagen. Prueba con una foto más nítida y de frente.": "We could not find a QR code in the image. Try a sharper photo, straight on.",
    "Este navegador no permite usar la cámara aquí. Sube una foto del código.": "This browser does not allow the camera here. Upload a photo of the code.",
    "No hay permiso para usar la cámara. Actívalo en el navegador o sube una foto.": "Camera permission is denied. Enable it in the browser or upload a photo.",
    "No se encontró una cámara disponible. Sube una foto del código.": "No camera is available. Upload a photo of the code.",
    "Usar la cámara": "Use the camera",
    "Detener cámara": "Stop camera",
    "Código cargado en el estudio. Ctrl+Z para volver a lo anterior.": "Code loaded into the studio. Ctrl+Z to go back to the previous state.",
    "Creamos el código con lo que compartiste.": "We created the code from what you shared.",
    "Sube una foto o una captura, o apunta con la cámara. Si quieres cambiar algo, ábrelo en el estudio y rediséñalo. La imagen no sale de tu equipo.": "Upload a photo or a screenshot, or point the camera. To change anything, open it in the studio and redesign it. The image never leaves your device.",
    "Leer un código QR": "Read a QR code",
    "Contenido: {0}": "Content: {0}",
    "Subir CSV o TXT": "Upload CSV or TXT",
    "Crear muchos códigos a la vez": "Create many codes at once",
    "Escribe un contenido por línea, sube un CSV o pega celdas desde Excel o Google Sheets (una fila por código). Todos usarán el diseño actual y se descargarán juntos en un ZIP.": "Write one content per line, upload a CSV or paste cells from Excel or Google Sheets (one row per code). All of them will use the current design and download together as a ZIP.",
    "La primera columna es el nombre del archivo": "The first column is the file name",
    "Nombre del archivo": "File name",
    "El máximo por lote es 500 códigos.": "The batch limit is 500 codes.",
    "Escribe al menos un contenido.": "Write at least one content.",
    "El archivo no tenía códigos válidos.": "The file had no valid codes.",
    "Se usará el diseño actual.": "The current design will be used.",
    "{0} código listo. Se usará el diseño actual.": "{0} code ready. The current design will be used.",
    "{0} códigos listos. Se usará el diseño actual.": "{0} codes ready. The current design will be used.",
    "Importados {0} códigos": "Imported {0} codes",
    "Descargar ZIP con {0}": "Download ZIP with {0}",
    "Creando {0} de {1}…": "Creating {0} of {1}…",
    "ZIP con {0} códigos descargado": "ZIP with {0} codes downloaded",
    "Descargado {0}": "Downloaded {0}",
    "Hoja con {0} copias descargada": "Sheet with {0} copies downloaded",
    "Varias copias del código en una página, listas para recortar. Imprime al 100 % para conservar el tamaño.": "Several copies of the code on one page, ready to cut. Print at 100 % to keep the size.",
    "Marcas de corte": "Cut marks",
    "Tamaño del papel": "Paper size",
    "Plantillas de tamaño": "Size templates",
    "Etiqueta 2 cm": "Label 2 cm",
    "Tarjeta 3 cm": "Card 3 cm",
    "Mesa 5 cm": "Table 5 cm",
    "Cartel 10 cm": "Poster 10 cm",
    "Ancho de cada código": "Width of each code",
    "Separación ": "Spacing ",
    "Copias": "Copies",
    "de {0} que caben": "of {0} that fit",
    "Vectorial: nítido a cualquier tamaño": "Vector: sharp at any size",
    "Para imprimir, descarga SVG o PDF: se ven nítidos a cualquier tamaño.": "To print, download SVG or PDF: they look sharp at any size.",
    "Imprime al 100 % para conservar el tamaño.": "Print at 100 % to keep the size.",
    "Aquí aparecerán los códigos que guardes. Diseña uno y pulsa": "The codes you save will appear here. Design one and press",
    "La biblioteca está vacía.": "The library is empty.",
    "Buscar en la biblioteca": "Search the library",
    "Buscar por nombre o contenido": "Search by name or content",
    "Nada coincide con «{0}».": "Nothing matches «{0}».",
    "Guardado «{0}»": "Saved «{0}»",
    "Abierto «{0}». Ctrl+Z para volver.": "Opened «{0}». Ctrl+Z to go back.",
    "Eliminado «{0}»": "Deleted «{0}»",
    "Nombre cambiado": "Name changed",
    "Se guardan en este navegador. Usa": "They are saved in this browser. Use",
    "para llevarlos a otro equipo.": "to move them to another device.",
    "El navegador no tiene más espacio. Borra códigos que no uses o exporta la biblioteca.": "The browser has no more space. Delete codes you do not use or export the library.",
    "Exportar biblioteca": "Export library",
    "Importar": "Import",
    "Ver el texto que guarda el código": "View the text the code stores",
    "Ese archivo no es una biblioteca de QR Studio.": "That file is not a QR Studio library.",
    "Lo que verá": "What it will show",

    // Lectura y legibilidad
    "¿Se podrá escanear?": "Will it scan?",
    "¿Qué abrirá el código?": "What will the code open?",
    "Probar lectura": "Test reading",
    "Probando lectura": "Testing reading",
    "Leyendo el código con un lector de prueba.": "Reading the code with a test reader.",
    "Se lee correctamente": "It reads correctly",
    "El lector de prueba lo leyó y el contenido coincide. Aun así, pruébalo con tu teléfono.": "The test reader read it and the content matches. Still, test it with your phone.",
    "Se lee otro contenido": "It reads other content",
    "Se lee otro contenido. Revisa los avisos.": "It reads other content. Check the warnings.",
    "El lector obtuvo un texto distinto. Sube la corrección o simplifica el diseño.": "The reader got a different text. Raise the correction or simplify the design.",
    "El lector de prueba no pudo leerlo": "The test reader could not read it",
    "El lector de prueba no pudo leerlo. Revisa los avisos.": "The test reader could not read it. Check the warnings.",
    "Los teléfonos leen más que este lector, pero revisa los avisos y prueba con tu cámara.": "Phones read more than this reader, but check the warnings and test with your camera.",
    "Prueba de lectura no disponible": "Reading test not available",
    "Escanéalo con tu teléfono antes de imprimir.": "Scan it with your phone before printing.",
    "Esperando contenido": "Waiting for content",
    "Cuando el formulario esté completo, revisaremos si el código se puede leer.": "When the form is complete, we will check whether the code can be read.",
    "Fondo transparente": "Transparent background",
    "Se leerá bien solo si lo pones sobre un fondo claro y liso.": "It will read well only if you place it on a light, plain background.",
    "Poco contraste ({0}:1)": "Poor contrast ({0}:1)",
    "La cámara no distingue los módulos del fondo. Oscurece los módulos o aclara el fondo.": "The camera cannot tell the modules from the background. Darken the modules or lighten the background.",
    "Colores invertidos": "Inverted colors",
    "Módulos claros sobre fondo oscuro: los teléfonos recientes lo leen, algunos lectores antiguos no.": "Light modules on a dark background: recent phones read it, some older readers do not.",
    "Contraste justo ({0}:1)": "Fair contrast ({0}:1)",
    "Se lee con buena luz. Con poca luz o impreso pequeño puede fallar.": "It reads well in good light. In low light or when printed small it may fail.",
    "Buen contraste ({0}:1)": "Good contrast ({0}:1)",
    "Los módulos se distinguen bien del fondo.": "The modules stand out well from the background.",
    "Logo grande para la corrección {0}": "Large logo for correction {0}",
    "Con corrección {0} el código solo se recupera del {1} % de daño. Sube a H para que el logo no estorbe.": "With correction {0} the code only recovers {1} % of damage. Use H so the logo does not get in the way.",
    "Cambiar a corrección H": "Switch to correction H",
    "Subir corrección a H": "Raise correction to H",
    "Logo al límite": "Logo at the limit",
    "Tapa casi todo lo que el código puede perder. Redúcelo un poco si vas a imprimir pequeño.": "It covers almost everything the code can lose. Reduce it a little if you will print it small.",
    "El logo cabe sin problema": "The logo fits without problems",
    "La corrección {0} compensa lo que tapa.": "Correction {0} makes up for what it covers.",
    "Margen correcto": "Correct margin",
    "Deja {0} módulos libres alrededor, lo que pide la norma.": "Leaves {0} free modules around, as the standard requires.",
    "Margen justo": "Fair margin",
    "Funciona sobre fondo liso. Sobre fotos o dibujos usa 4 módulos.": "Works on a plain background. On photos or drawings use 4 modules.",
    "Sin margen": "No margin",
    "Sin espacio libre alrededor, la cámara no encuentra dónde empieza el código.": "Without free space around, the camera cannot find where the code starts.",
    "Poner margen de 4": "Set margin to 4",
    "Demasiado contenido": "Too much content",
    "Con {0} × {0} módulos cuesta leerlo. Acorta el enlace o el texto.": "With {0} × {0} modules it is hard to read. Shorten the link or the text.",
    "Código denso": "Dense code",
    "Imprímelo de al menos {0} cm por lado.": "Print it at least {0} cm per side.",
    "Tamaño mínimo {0} cm": "Minimum size {0} cm",
    "Para leerlo a más distancia, cuenta 1 cm por cada 10 cm de distancia.": "To read it from farther away, allow 1 cm for every 10 cm of distance.",
    "Recupera hasta un 7 % de daño. Código más simple, bueno para pantallas.": "Recovers up to 7 % of damage. Simpler code, good for screens.",
    "Recupera hasta un 15 % de daño. Equilibrado para casi todo.": "Recovers up to 15 % of damage. Balanced for almost everything.",
    "Recupera hasta un 25 % de daño. Para exteriores o superficies que se ensucian.": "Recovers up to 25 % of damage. For outdoors or surfaces that get dirty.",
    "Recupera hasta un 30 % de daño. La mejor opción si lleva logo.": "Recovers up to 30 % of damage. The best choice if it has a logo.",
    "Escanéame": "Scan me",
    "Ver menú": "View menu",
    "Wi-Fi gratis": "Free Wi-Fi",
    "Sígueme": "Follow me",
    "Guárdame": "Save me",

    // Varios
    "QR Studio quedó instalado. Ábrelo desde tu escritorio o pantalla de inicio.": "QR Studio is installed. Open it from your desktop or home screen.",
    "Listo: QR Studio ya funciona sin conexión.": "Done: QR Studio now works offline.",
    "Mi código": "My code",
    "Código QR": "QR code",
    "Código QR:": "QR code:",
    "Código QR: {0}": "QR code: {0}",
    "Módulos {0} sobre fondo {1}": "Modules {0} on background {1}",
    "Versión": "Version",
    "Datos": "Data",
    "Corrección": "Correction",
    "Corrección {0}, margen {1}": "Correction {0}, margin {1}",
    "{0} byte": "{0} byte",
    "{0} bytes": "{0} bytes",
    "{0} bytes. Esto es exactamente lo que leerá el teléfono.": "{0} bytes. This is exactly what the phone will read.",
    "Cambiar a English": "Switch to English",
    "SMS a {0}": "SMS to {0}",
    "Llamar a {0}": "Call {0}",
    "Cambiar a español": "Switch to Spanish",
    "Idioma": "Language",
    "Cargando": "Loading",
    "Sube una foto o una captura": "Upload a photo or a screenshot",
    "Imagen copiada": "Image copied"
  };

  // Mapa inverso (inglés -> español), para volver al español sin perder texto.
  const REV = {};
  for (const k of Object.keys(EN)) if (!(EN[k] in REV)) REV[EN[k]] = k;

  // ---------------------------------------------------------------- estado
  const STORE_KEY = "qrstudio.idioma";
  let lang = "es";

  function detect() {
    try {
      const saved = root.localStorage && root.localStorage.getItem(STORE_KEY);
      if (saved === "en" || saved === "es") return saved;
    } catch (_) { /* sin almacenamiento */ }
    const nav = root.navigator && root.navigator.language;
    return nav && /^en\b/i.test(nav) ? "en" : "es";
  }

  function fill(text, args) {
    return String(text).replace(/\{(\d+)\}/g, (m, i) => (args[i] !== undefined ? String(args[i]) : m));
  }

  // Traduce un mensaje con valores: t("Estilo {0} aplicado", 2)
  function t(key, ...args) {
    const text = lang === "en" && EN[key] !== undefined ? EN[key] : key;
    return fill(text, args);
  }

  function getLang() { return lang; }

  // ---------------------------------------------------------------- DOM
  const ATTRS = ["placeholder", "title", "aria-label", "alt", "aria-valuetext"];
  const OBSERVE = { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS };
  let observer = null;

  function mapFor(text) {
    return lang === "en" ? EN[text] : REV[text];
  }

  function translateText(node) {
    const raw = node.nodeValue;
    if (!raw) return;
    const key = raw.trim();
    if (!key) return;
    const target = mapFor(key);
    if (target === undefined || target === key) return;
    const lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    node.nodeValue = lead + target + trail;
  }

  function translateAttrs(el) {
    for (const a of ATTRS) {
      if (!el.hasAttribute || !el.hasAttribute(a)) continue;
      const v = el.getAttribute(a).trim();
      const target = mapFor(v);
      if (target !== undefined && target !== v) el.setAttribute(a, target);
    }
  }

  function translateTree(start) {
    if (!start) return;
    if (start.nodeType === 3) return translateText(start);
    if (start.nodeType !== 1) return;
    translateAttrs(start);
    const walker = document.createTreeWalker(start, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 3) translateText(n); else translateAttrs(n);
    }
  }

  // Pausa el observador mientras escribimos, para no reaccionar a nuestros propios cambios.
  function paused(fn) {
    if (observer) observer.disconnect();
    try { fn(); } finally { if (observer) observer.observe(document.body, OBSERVE); }
  }

  function startObserver() {
    if (observer || !root.MutationObserver) return;
    observer = new MutationObserver((records) => {
      paused(() => {
        for (const r of records) {
          if (r.type === "childList") r.addedNodes.forEach((n) => translateTree(n));
          else if (r.type === "characterData") translateText(r.target);
          else if (r.type === "attributes") translateAttrs(r.target);
        }
      });
    });
    observer.observe(document.body, OBSERVE);
  }

  // Título y descripción de la página: se traducen aparte porque no están en el <body>.
  let headEs = null;
  function translateHead() {
    const meta = document.querySelector('meta[name="description"]');
    if (!headEs) headEs = { title: document.title, desc: meta ? meta.getAttribute("content") : null };
    const pick = (s) => (lang === "en" && EN[s] !== undefined ? EN[s] : s);
    document.title = pick(headEs.title);
    if (meta && headEs.desc) meta.setAttribute("content", pick(headEs.desc));
  }

  function apply() {
    paused(() => translateTree(document.body));
    translateHead();
    document.documentElement.lang = lang;
    renderFlag();
  }

  // ---------------------------------------------------------------- bandera
  // Banderas en SVG incrustado: no dependen de imágenes externas.
  const FLAGS = {
    es: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#AA151B"/><rect y="4" width="24" height="8" fill="#F1BF00"/></svg>',
    en: '<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false"><rect width="24" height="16" fill="#fff"/>' +
      '<g fill="#B22234"><rect y="0" width="24" height="1.23"/><rect y="2.46" width="24" height="1.23"/><rect y="4.92" width="24" height="1.23"/><rect y="7.38" width="24" height="1.23"/><rect y="9.85" width="24" height="1.23"/><rect y="12.31" width="24" height="1.23"/><rect y="14.77" width="24" height="1.23"/></g>' +
      '<rect width="10" height="8.6" fill="#3C3B6E"/></svg>'
  };

  function renderFlag() {
    const btn = document.getElementById("langBtn");
    if (!btn) return;
    const label = lang === "en" ? "Change language: Español" : "Cambiar idioma: English";
    btn.innerHTML = FLAGS[lang] + '<span class="lang-code">' + (lang === "en" ? "EN" : "ES") + "</span>";
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  }

  function setLang(next) {
    if (next !== "en" && next !== "es") return;
    lang = next;
    try { root.localStorage && root.localStorage.setItem(STORE_KEY, next); } catch (_) { /* sin almacenamiento */ }
    if (typeof document !== "undefined") apply();
    if (root.dispatchEvent && root.CustomEvent) root.dispatchEvent(new root.CustomEvent("qrstudio:idioma", { detail: next }));
  }

  function toggle() { setLang(lang === "en" ? "es" : "en"); }

  function init() {
    lang = detect();
    const btn = document.getElementById("langBtn");
    if (btn) btn.addEventListener("click", toggle);
    startObserver();
    apply();
    // Si la página arranca en inglés, los textos con valores (avisos, resumen) se armaron antes de
    // conocer el idioma. Se avisa después de que la app termine de arrancar para que los vuelva a componer.
    if (lang === "en" && root.dispatchEvent && root.CustomEvent) setTimeout(() => root.dispatchEvent(new root.CustomEvent("qrstudio:idioma", { detail: lang })), 0);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
  }

  return { t, getLang, setLang, toggle, init, EN, REV, FLAGS };
});
