**No, no sirve para publicarla hoy.** Tiene vulnerabilidades de seguridad activas, fallos funcionales que harán perder pedidos y problemas graves de accesibilidad y experiencia de usuario.

Aquí tienes el desglose por prioridad:

---

### 1. Bloqueantes de seguridad (no publicar sin corregir esto)
* **Vulnerabilidad XSS (inyección de código):**
  `saludo.innerHTML = 'Te recomendó ' + p.get('de');` inserta un parámetro de la URL directo como HTML. Un enlace malicioso como `?de=<img src=x onerror=...>` ejecutaría JavaScript en el navegador del cliente. **Solución:** usar `textContent` en lugar de `innerHTML`.
* **Clave expuesta en el frontend:**
  `const CLAVE = 'clave-de-prueba-no-real'` enviada en `Authorization` queda visible para cualquiera que inspeccione la página. Nunca pongas credenciales reales en el HTML/JS del cliente; un formulario público de pedidos no debe autenticarse con una clave fija en el navegador (en su lugar, protege el endpoint en el servidor con *rate limiting* y validación).
* **Precio manipulable desde el cliente:**
  `<input type="hidden" name="precio" value="180">` puede modificarse trivialmente desde las herramientas de desarrollador (a `0` o `1`). El servidor siempre debe calcular el precio a partir del producto/tamaño elegido, nunca confiar en un valor enviado por el navegador.

---

### 2. Errores funcionales y de negocio
* **El envío al servidor puede fallar y decir «Listo» igual:**
  * Falta el header `'Content-Type': 'application/json'` en `fetch`; muchos backends rechazarán o no parsearán el `JSON.stringify(d)`.
  * No comprueba `res.ok` ni usa `try/catch`. Si el servidor devuelve error (`400`, `500`), `fetch` no lanza excepción y la página igualmente muestra `"Listo"`, haciéndole creer al cliente que su pedido fue tomado. Si falla la red, el error queda sin capturar y el usuario no recibe aviso.
* **Riesgo de pedidos duplicados y sin confirmación real:**
  No deshabilita el botón mientras envía ni limpia el formulario al terminar. Si el cliente pulsa dos veces, enviará dos pedidos.
* **No se puede especificar qué torta se pide:**
  El formulario solo pide nombre, teléfono y fecha (y manda un precio oculto fijo de `180` sin moneda), pero el cliente no puede elegir tamaño (chica, mediana o grande), sabor, dedicatoria ni modalidad de entrega/retiro.
* **Inputs mal tipados y sin validación útil:**
  `telefono` y `fecha` son campos de texto comunes en vez de `type="tel"` y `type="date"` (con fecha mínima para evitar encargos en el pasado o sin anticipación), y no tienen `required` ni `autocomplete`.
* **Se rompe en celulares:**
  `<img src="torta.jpg" width="640" height="420">` no tiene `max-width: 100%; height: auto;`, por lo que desbordará pantallas móviles y generará scroll horizontal.
* **Acceso implícito al DOM por `id`:**
  Usar `saludo`, `ver`, `detalle`, `pedido` y `error` como variables globales sin `document.getElementById(...)` es frágil y propenso a colisiones.

---

### 3. Problemas graves de accesibilidad
* **Sin indicador de foco (`outline: none`):** elimina el contorno de foco en inputs y botones sin definir un `:focus-visible` alternativo; impide usar la página con teclado.
* **Contraste ilegible en `.bajada`:** `#b5b5b5` sobre `#fff` da ~2.1:1 (el mínimo WCAG AA es 4.5:1).
* **Faltan atributos básicos:** `lang="es"` en `<html>`, `alt` descriptivo en `<img>` y etiquetas `<label for="...">` reales (el `placeholder` desaparece al escribir y no reemplaza al `<label>`).
* **Acordeón inaccesible y rígido:** al botón `#ver` le faltan `aria-expanded` y `aria-controls`; `.detalle` con `height: 180px` fija puede cortar el contenido si el usuario aumenta el tamaño de letra, y la animación `height .9s` es muy lenta, fuerza *reflow* y no respeta `prefers-reduced-motion`.
* **Mensajes de estado sin anunciar:** `<p id="error">` necesita `aria-live="polite"` (o `role="alert"` para errores) para que los lectores de pantalla informen el resultado del envío.

---

### 4. UX y contenido que restan confianza
* **Botones problemáticos:**
  * `<button type="reset">Borrar todo</button>` al lado de enviar es un antipatrón: facilita perder los datos por accidente. Conviene eliminarlo.
  * `"OK"` es vago; mejor `"Enviar pedido"` o `"Solicitar torta"`.
* **Mensajes poco útiles:** `"Dato inválido"` no indica qué campo falta ni cómo corregirlo; `"Listo"` no explica qué ocurre después (por ejemplo, si los contactarán para confirmar disponibilidad y pago).
* **Texto genérico sin información real:**
  * *"Tortas por encargo en tu ciudad"* → no dice qué ciudad ni zona de cobertura.
  * *"Soluciones innovadoras que transforman tus momentos especiales"* y las tarjetas de *Calidad / Confianza / Pasión* son frases vacías que no diferencian a la pastelería; conviene reemplazarlas por sabores, precios claros por tamaño, horas de anticipación, horarios y un teléfono/WhatsApp visible.
  * *"El 97 % de nuestros clientes vuelve a pedir"* suena inventado sin respaldo y resta credibilidad.

---

### Mínimo indispensable para poder publicarla hoy
1. Cambiar `saludo.innerHTML` por `saludo.textContent`, quitar `CLAVE` del frontend y eliminar el `<input type="hidden" name="precio">` (calcular el precio en el backend).
2. Agregar `Content-Type: application/json`, verificar `res.ok` con `try/catch`, deshabilitar el botón durante el envío y mostrar errores específicos por campo y una confirmación clara.
3. Añadir selector de tamaño/sabor, `<label>` reales, `type="tel"`, `type="date"` y `max-width: 100%; height: auto` en la imagen.
4. Corregir accesibilidad básica: `lang="es"`, `alt` en la imagen, contraste de `.bajada` (p. ej. `#555`), devolver el foco visible (`:focus-visible`) y quitar el botón `"Borrar todo"`.
5. Reemplazar el texto genérico por datos reales del negocio (ciudad, precios, anticipación mínima y contacto directo).
