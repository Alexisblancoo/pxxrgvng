**No, no sirve para publicarla hoy.** Tiene vulnerabilidades de seguridad críticas, errores funcionales que pueden hacer perder pedidos y problemas graves de accesibilidad, diseño móvil y contenido.

---

### 1. Bloqueadores de seguridad (críticos)

- **XSS reflejado (`saludo.innerHTML`)**: `saludo.innerHTML = 'Te recomendó ' + p.get('de')` inyecta el parámetro `?de=` directamente como HTML. Cualquier persona puede compartir un enlace malicioso (por ejemplo `?de=<img src=x onerror=...>`) y ejecutar JavaScript en el navegador de tus clientes. Debe usar `textContent`.
- **Credencial en el frontend (`CLAVE`)**: enviar `Authorization: CLAVE` desde JavaScript público expone la clave a cualquiera que abra el código fuente. Un formulario público de pedidos no debe autenticarse con una clave fija en el cliente (y si el backend exige esa clave, el diseño de autenticación está roto).
- **Precio manipulable desde el cliente**: `<input type="hidden" name="precio" value="180">` permite que cualquiera cambie el precio desde las herramientas del navegador antes de enviar. El precio debe calcularse exclusivamente en el servidor según el producto/tamaño elegido.

---

### 2. Errores funcionales (rompen la toma de pedidos)

- **Falta `Content-Type: application/json`**: `fetch` envía `JSON.stringify(d)` sin ese header, por lo que sale como `text/plain`. La mayoría de los backends no parsearán el JSON o devolverán `400`/`415`.
- **Falsa confirmación de pedido**: `fetch` no lanza error ante respuestas `400`, `401`, `404` o `500`, y tampoco hay `try/catch` para fallos de red. Aunque `/api/pedidos` falle, la página siempre muestra `"Listo"` y engaña al cliente haciéndole creer que su pedido quedó registrado.
- **El pedido no dice qué torta quiere el cliente**: el formulario solo pide nombre, teléfono y fecha; no permite elegir tamaño, sabor, diseño, dedicatoria ni si es retiro o envío. Además, hay tres tamaños distintos en el texto pero un único precio fijo oculto (`180`) sin moneda.
- **Sin protección contra envíos duplicados ni limpieza**: no se deshabilita el botón durante el envío (un doble clic crea dos pedidos) ni se limpia el formulario al confirmar con éxito.
- **Validación insuficiente**: solo comprueba que los campos no estén vacíos (`"   "` pasa como válido), no valida teléfono ni formato/rango de fecha (permite pedir para ayer o escribir texto libre porque el input no es `type="date"`).
- **Variables globales implícitas**: usa `saludo`, `ver`, `detalle`, `pedido` y `error` apoyándose en el acceso global por `id` en lugar de `document.getElementById(...)`, lo cual es frágil.

---

### 3. Accesibilidad

- **Sin indicador de foco**: `input,button{outline:none}` elimina el contorno de teclado sin ofrecer alternativa (`:focus-visible`). Quienes navegan con teclado quedan ciegos.
- **Contraste insuficiente**: `.bajada` usa `#b5b5b5` sobre `#fff` (~2,05:1; WCAG AA exige mínimo 4,5:1). Es casi ilegible.
- **Inputs sin `<label>`**: depender solo de `placeholder` dificulta el uso con lectores de pantalla y desaparece al escribir. Faltan también `type="tel"`, `type="date"`, `required` y `autocomplete`.
- **Imagen sin `alt`**: `<img src="torta.jpg" ...>` no tiene texto alternativo.
- **Falta `lang="es"`** en `<html>`.
- **Desplegable inaccesible**: el botón `"Ver tamaños"` no tiene `aria-expanded` ni `aria-controls`, y ocultar con `height: 0` no remueve el contenido del árbol de accesibilidad (además, para un desplegable simple conviene usar `<details>` y `<summary>`).
- **Mensajes sin región viva**: `#error` necesita `role="alert"` o `aria-live="polite"` para que lectores de pantalla anuncien errores y confirmaciones (y conviene separar el estado de error del de éxito).

---

### 4. Diseño móvil y animación

- **Desborde horizontal en móvil**: la imagen tiene `width="640"` y ningún `max-width: 100%; height: auto;` en CSS, por lo que en pantallas menores a ~688 px rompe el ancho de la página.
- **Formulario sin maquetación**: los `<input>` y `<button>` quedan en línea sin estructura consistente.
- **Animación lenta y rígida**: `.detalle` anima `height` (provoca recalculo de layout) durante `0.9s` (muy lento para un desplegable; debería rondar `200ms`), fija `height: 180px` (deja un hueco enorme o corta el texto si se hace zoom) y no respeta `@media (prefers-reduced-motion: reduce)`.

---

### 5. UX y textos

- **Botón destructivo peligroso**: `<button type="reset">Borrar todo</button>` está pegado al envío y antes en el orden de tabulación; es fácil pulsarlo por error y perder los datos. Conviene eliminarlo.
- **Etiquetas y mensajes vagos**: `"OK"` no explica qué ocurre (mejor `"Enviar pedido"`), `"Dato inválido"` no dice qué campo corregir, y `"Listo"` no indica qué pasa después (si la pastelería confirma por WhatsApp/teléfono, en cuánto tiempo, cómo se paga).
- **Copy genérico / poco creíble**:
  - *"en tu ciudad"* no aclara en qué ciudad o zona trabajan.
  - *"Soluciones innovadoras que transforman tus momentos especiales"* suena a plantilla corporativa, no a pastelería.
  - *"El 97 % de nuestros clientes vuelve a pedir"* sin respaldo resta credibilidad.
  - Las tres tarjetas (*Calidad / Confianza / Pasión*) son relleno vacío; ese espacio sirve mucho más para mostrar sabores, precios por tamaño, anticipación mínima y zona de entrega.
  - Ocultar los tamaños detrás de un botón agrega fricción innecesaria a información clave de compra.

---

### Mínimo indispensable para poder publicarla

1. Cambiar `saludo.innerHTML` por `textContent`, quitar `CLAVE` del frontend y eliminar el `<input type="hidden" name="precio">` (calcular precio en el servidor).
2. Agregar `Content-Type: application/json`, verificar `res.ok`, envolver `fetch` en `try/catch`, deshabilitar el botón mientras envía y mostrar errores/confirmaciones claros.
3. Incorporar al formulario los datos reales del pedido (tamaño con precio visible, sabor/observaciones, `type="tel"`, `type="date"` con fecha mínima y `<label>` en cada campo) y quitar el botón `reset`.
4. Corregir accesibilidad y móvil: `lang="es"`, `alt` en la imagen, `max-width: 100%; height: auto;`, quitar `outline: none` (o definir `:focus-visible`) y oscurecer `.bajada` (por ejemplo `#555`).
5. Reemplazar los textos genéricos por información concreta de la pastelería (ciudad/zona, sabores, precios y tiempos de anticipación).
