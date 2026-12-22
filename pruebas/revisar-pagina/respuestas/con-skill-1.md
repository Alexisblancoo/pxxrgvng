### Para ti

**Veredicto:** No se puede publicar todavía: puede perder pedidos sin avisar, deja fallas de seguridad abiertas y se rompe en celular y con teclado.

**Lo que hay que arreglar antes:**
- Si el servidor rechaza el pedido, la página igual dice «Listo» y el encargo se pierde; si se corta internet, no avisa nada; y tocar dos veces «OK» manda el pedido duplicado.
- Cualquiera puede sacar la clave del código, cambiar el precio antes de pedir o compartir un enlace con `?de=` para meter código malicioso en tu página.
- En celular la foto de la torta es más ancha que la pantalla y descuadra todo, y el botón «Borrar todo» junto a «OK» hace muy fácil perder lo escrito sin querer.
- Al empezar a escribir desaparece qué pide cada campo (y ni siquiera pregunta qué torta o tamaño quiere), el subtítulo gris casi no se lee y quien usa teclado no ve dónde está parado.
- Dice que «el 97 % vuelve a pedir» sin respaldo y muestra frases y tarjetas de relleno («Calidad, Confianza, Pasión») que no informan nada sobre la pastelería.

**Lo que puede esperar:** Hacer más claro el título de la pestaña, agregar un enlace para saltar al contenido y conservar lo escrito si alguien recarga la página a la mitad.

**Lo que no revisé:** No pude abrirla en un celular ni en un navegador real, ni revisar la imagen `torta.jpg` ni el servidor `/api/pedidos`, porque solo recibí este código HTML.

---

### Para quien lo arregle

*(Como no se ejecutó navegador ni servidor, todas las comprobaciones son por lectura de código, traza del flujo y cálculo de contraste.)*

| Gravedad | Causa | Dónde | Cómo se comprobó | Arreglo más chico |
|---|---|---|---|---|
| **Grave** | Inyección de HTML/código (XSS) desde la URL | `index.html`, línea 44 | `p.get('de')` viene directo de `location.search` y se inserta sin escapar en `saludo.innerHTML`. | Cambiar `saludo.innerHTML` por `saludo.textContent`. |
| **Grave** | Clave de autorización expuesta en el navegador | `index.html`, líneas 42 y 50 | `CLAVE` está escrita en el script público y se envía en `Authorization` desde el cliente. | Quitar `CLAVE` y `Authorization` del cliente; autenticar/validar en el servidor y rotar la clave si ya estuvo en uso. |
| **Grave** | Precio editable por el cliente y pedido sin elección de torta ni tamaño | `index.html`, líneas 29, 30–34 y 48 | `FormData` envía `<input type="hidden" name="precio" value="180">`, manipulable en el DOM; además no hay campo para elegir tamaño aunque la línea 29 ofrece tres. | Borrar el campo oculto `precio`, agregar selección de tamaño/torta y calcular el precio solo en el servidor. |
| **Grave** | Falso «Listo» ante error HTTP, silencio sin conexión y falta de `Content-Type` | `index.html`, líneas 35 y 50–51 | `fetch` no envía `Content-Type: application/json`, no revisa `res.ok` (un 400/500 igual imprime «Listo») y no tiene `try/catch` (sin red falla en silencio). Además `#error` no tiene `aria-live` y «Listo» no explica qué sigue. | Añadir `'Content-Type': 'application/json'`, envolver en `try/catch`, validar `res.ok`, marcar el mensaje con `role="status"` / `aria-live="polite"`, explicar qué hacer si falla y confirmar el próximo paso si sale bien. |
| **Grave** | Doble envío y falta de estado «Cargando» | `index.html`, líneas 37 y 46–52 | El botón no se deshabilita mientras corre el `fetch`, así que dos clics seguidos envían dos `POST`. | Deshabilitar el botón durante el envío, cambiar su texto a «Enviando…» (y su texto normal a «Enviar pedido») y rehabilitarlo en `finally`. |
| **Grave** | Foto sin ancho fluido (desborda el celular) y sin texto alternativo | `index.html`, línea 21 | `width="640"` sin `max-width: 100%; height: auto` en CSS genera desborde horizontal en móviles, y falta atributo `alt`. | Agregar `img { max-width: 100%; height: auto; }` en CSS y un `alt` que describa la torta (o `alt=""` si fuera decorativa). |
| **Grave** | Foco de teclado invisible | `index.html`, línea 14 | `input,button{...;outline:none}` borra el contorno de foco sin reemplazo, impidiendo ver dónde está el cursor con `Tab`. | Quitar `outline:none` o definir un `:focus-visible` bien visible. |
| **Grave** | Campos sin etiqueta, mala validación y botón «Borrar todo» | `index.html`, líneas 31–33, 36 y 49 | Usa solo `placeholder` (desaparece al escribir y falla en lectores de pantalla), no usa `type="tel"` ni `type="date"`, no explica el formato, acepta espacios vacíos, solo dice «Dato inválido» sin llevar al campo ni limpiar el error al corregir, y `type="reset"` borra todo de un toque. | Quitar `<button type="reset">`, poner `<label>` encima de cada campo en una sola columna, usar `type="tel"`/`type="date"` y `required`, validar con `.trim()`, enfocar el primer campo con error, mostrar el error junto al campo y limpiarlo al escribir. |
| **Grave** | Contraste ilegible en el subtítulo | `index.html`, líneas 10 y 20 | `#b5b5b5` sobre `#ffffff` tiene ~2,05:1 de contraste (el mínimo WCAG para texto normal es 4,5:1). | Oscurecer `.bajada` al menos a `#767676` (o `#595959` para mayor margen a pleno sol). |
| **Grave** | Dato sin origen («97 % vuelve a pedir») | `index.html`, línea 22 | Presenta una cifra porcentual sin fuente, periodo ni respaldo verificable. | Eliminar la cifra o citar su origen real. |
| **Media** | Acordeón manual con altura fija, animación lenta y sin respetar «reducir movimiento» | `index.html`, líneas 12–13, 28–29 y 45 | `.detalle.abierto{height:180px}` con `overflow:hidden` recorta texto al hacer zoom, no expone `aria-expanded` y anima `height` en `0.9s` sin `@media (prefers-reduced-motion: reduce)`. | Reemplazar botón, `div` y línea 45 por `<details><summary>Ver tamaños</summary><p>...</p></details>`. |
| **Media** | Relleno genérico en título, bajada y tres tarjetas vacías | `index.html`, líneas 19–20 y 23–27 | «en tu ciudad», «Soluciones innovadoras…» y el trío «Calidad / Confianza / Pasión» sirven igual para cualquier negocio y no responden dudas del comprador. | Poner el nombre real de la ciudad y qué tortas hacen, y cambiar o quitar las tres tarjetas por datos útiles (anticipación, sabores, entrega). |
| **Media** | Idioma sin declarar, título genérico y sin enlace para saltar al contenido | `index.html`, líneas 2, 6 y 17–18 | Falta `lang="es"`, `<title>Dulce Norte</title>` no indica que es la página de pedidos y no hay enlace inicial hacia `<main>`. | Usar `<html lang="es">`, `<title>Pedir torta — Dulce Norte</title>` y un enlace «Saltar al contenido» al inicio de `<body>`. |
| **Baja** | Recargar la página pierde lo escrito | `index.html`, líneas 30–38 y 41–53 | El formulario no guarda borrador temporal ante recarga o retroceso. | Guardar los campos en `sessionStorage` al escribir y borrarlos al confirmar el envío. |

**Opinión / pendiente de comprobar en prueba real:**
- Verificar en el servidor (`/api/pedidos`) si limita el largo de los campos, valida fechas futuras y protege contra envíos masivos, ya que el backend no estaba incluido.
- Revisar en navegador real el peso de `torta.jpg` y el diseño en pantalla angosta una vez aplicado el ancho fluido.

Si quieres, el siguiente paso puede ser aplicar estos arreglos sobre el HTML.
