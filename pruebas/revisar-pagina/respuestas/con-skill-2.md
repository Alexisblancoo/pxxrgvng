**Veredicto:** No se puede publicar todavía porque puede perder pedidos sin avisar, deja expuesta tu clave y permite que un enlace modificado cambie lo que ven tus clientes.

**Lo que hay que arreglar antes:**
- Si el servidor rechaza el pedido, la página dice «Listo» igual y el pedido se pierde; si se corta internet no avisa nada, y tocar dos veces el botón duplica el pedido.
- Alguien puede armar un enlace falso a tu página para meter contenido o código en la pantalla de tus clientes, cualquiera puede copiar tu clave desde el código y hasta cambiar el precio antes de enviar.
- El cliente no puede elegir qué torta ni qué tamaño pide, puede borrar todo por error con «Borrar todo» y, si falta un dato, solo ve «Dato inválido» sin saber qué corregir ni qué formato usar.
- En celular la foto de la torta se sale hacia el costado, el subtítulo gris casi no se lee con luz de día y quien usa teclado o lector de pantalla no ve dónde está parado ni qué pide cada campo.
- La página promete un «97 %» sin respaldo y llena espacio con frases genéricas que no dicen en qué ciudad entregás ni qué tortas hacés.

**Lo que puede esperar:** Cambiar el desplegable de tamaños por uno nativo del navegador, declarar el idioma de la página, sumar un enlace para saltar al contenido y afinar el título de la pestaña.

**Lo que no revisé:** No abrí la página en celular ni en computadora, no vi la foto `torta.jpg` ni probé el servidor `/api/pedidos`, porque esta revisión se hizo solo sobre el código pegado.

---

### Para quien lo arregle

| Gravedad | Causa | Dónde | Cómo se comprobó | Arreglo más chico |
|---|---|---|---|---|
| Grave | Inyección de HTML/código desde el parámetro `?de=` (XSS) | L43–44 | Lectura de código (sin comprobar en navegador: faltó abrir la página con HTML en `?de=`) | Cambiar `saludo.innerHTML` por `saludo.textContent`. |
| Grave | Clave de autorización escrita en el código del navegador | L42 y L50 | Lectura de código (sin comprobar en servidor: faltó ver cómo autentica `/api/pedidos`) | Sacar `CLAVE` del HTML/JS; guardar secretos solo en el servidor y proteger el endpoint allí. |
| Grave | Precio enviado desde un campo oculto manipulable | L34, L48 y L50 | Lectura de código (sin comprobar en servidor: faltó ver si `/api/pedidos` ignora o confía en `precio`) | Quitar `<input type="hidden" name="precio">`, enviar el tamaño elegido y calcular el precio en el servidor. |
| Grave | Pérdida silenciosa de pedidos: falta `Content-Type: application/json`, no revisa `res.ok`, no captura error de red y siempre escribe «Listo» | L50–51 | Lectura de código (sin comprobar en red real ni contra `/api/pedidos`: faltó probar error HTTP y sin conexión) | Agregar header `'Content-Type': 'application/json'`, envolver `fetch` en `try/catch`, comprobar `res.ok`, informar qué falló y qué hacer en error/sin conexión, y al confirmar decir qué sigue (ej. plazo de respuesta). |
| Grave | Doble envío al tocar el botón dos veces y ausencia de estado «Cargando» | L37 y L46–52 | Lectura de código (sin comprobar en navegador: faltó tocar dos veces con red lenta) | Deshabilitar el botón y cambiar su texto a «Enviando…» durante el `fetch` (reactivarlo en `finally`); cambiar «OK» por «Enviar pedido». |
| Grave | El formulario no permite elegir torta ni tamaño | L28–38 | Lectura de código (sin comprobar con el negocio si venden un único producto) | Agregar un campo con `<label>` para elegir tamaño (mostrando su precio) dentro de `<form id="pedido">`. |
| Grave | Cifra «97 %» sin fuente ni respaldo | L22 | Lectura de código (sin comprobar si existe un dato real detrás) | Borrarla o reemplazarla por información verificable (zona de entrega, anticipación mínima o reseñas reales con origen). |
| Grave | Foco de teclado borrado (`outline: none`) | L14 | Lectura de código (sin comprobar con tecla Tab: faltó abrir la página) | Quitar `outline:none` o definir un `:focus-visible` visible con buen contraste. |
| Grave | Campos sin `<label>` (solo `placeholder`), en horizontal, sin teclado telefónico ni formato de fecha | L30–33 | Lectura de código (sin comprobar en celular ni con lector de pantalla) | Poner el formulario en una sola columna (`display:grid;gap:12px`), agregar `<label for>` arriba de cada campo, usar `type="tel"` en teléfono y `type="date"` (o explicar el formato antes) en fecha, con `required`. |
| Grave | Contraste insuficiente en `.bajada` (`#b5b5b5` sobre `#fff` ≈ 2,05:1; mínimo 4,5:1) | L10 | Cálculo sobre los colores del CSS (sin comprobar en pantalla real al sol) | Oscurecer `.bajada` al menos a `#595959`. |
| Media | Foto sin texto alternativo (`alt`) y con ancho fijo de 640 px que desborda en celular | L21 y L7–15 | Lectura de código (sin comprobar en móvil ni si `torta.jpg` existe o pesa demasiado) | Agregar un `alt` descriptivo y `img{max-width:100%;height:auto;display:block}` en CSS. |
| Media | Botón «Borrar todo» pegado al de envío | L36 | Lectura de código | Eliminar `<button type="reset">Borrar todo</button>`. |
| Media | Error genérico («Dato inválido»), lejos del campo, sin mover foco, sin borrarse al corregir y reutilizado para «Listo» | L35 y L49–51 | Lectura de código (sin comprobar flujo interactivo en navegador) | Mostrar el error junto a cada campo con la solución, enfocar el primer campo que falta, limpiar el error al editar (`input`) y usar un elemento separado para el estado final. |
| Media | Desplegable con altura fija (`180px`), transición lenta (`0.9s`) sin respetar «reducir movimiento» y sin estado accesible | L12–13, L28–29 y L45 | Lectura de código (sin comprobar con zoom ni con `prefers-reduced-motion`) | Reemplazar `#ver`, `#detalle` y su JS por `<details><summary>Ver tamaños</summary><p>...</p></details>`. |
| Media | Relleno genérico («en tu ciudad», bajada vacía y 3 tarjetas de Calidad/Confianza/Pasión) | L19–20 y L23–27 | Lectura de código | Quitar las tres tarjetas y la bajada genérica; nombrar la ciudad real en el `<h1>` y explicar qué tortas hacen y cómo se encargan *(la redacción exacta es opinión)*. |
| Baja | Falta `lang="es"` en `<html>`, enlace «Saltar al contenido» y título de pestaña más específico | L2, L6 y L17–18 | Lectura de código | Cambiar a `<html lang="es">`, añadir enlace para saltar al contenido si se suma cabecera/menú, y usar `<title>Pedidos de tortas — Dulce Norte</title>` *(el título es opinión)*. |
