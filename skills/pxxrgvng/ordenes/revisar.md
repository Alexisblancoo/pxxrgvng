# Revisar

Sirve para una página, un texto, un cambio de código o un plan. Es solo lectura: se arregla después, si la persona lo pide.

1. **Mirar la cosa real** en celular y en computadora, o el cambio completo si es código. Para una página con terminal, empieza por `scripts/mirar.mjs`. Para código, usa también [code-review](../matt/code-review/GUIA.md).
2. **Abrir las fichas** de lo que se revisa, una o dos.
3. **Intentar romperlo.** En una página: enviar vacío, texto larguísimo, recargar a la mitad, sin conexión, solo con teclado, con «reducir movimiento». En un texto o un plan: huecos, contradicciones y casos raros. Lo que envía datos se prueba en una copia o con los envíos cortados, porque un pedido falso le llega a alguien.
4. **Buscar relleno** con la lista de abajo.
5. **Reproducir cada hallazgo.** El que no se pudo reproducir se marca «sin comprobar» y dice qué faltó.

## Señales de relleno

- Una frase que serviría igual para otra empresa
- «No es X, es Y», tríos forzados, cierres que repiten lo ya dicho
- Tres tarjetas iguales con icono, título y texto
- Degradado, sombra o etiqueta en mayúsculas puestos por costumbre
- La misma animación de entrada en cada sección
- Una imagen repetida para llenar
- Código para un caso que nadie pidió, o una pieza que solo reenvía a otra
- Una promesa, cifra o testimonio sin origen

## Qué se entrega

**Primero, para la persona.** Entra en una pantalla de celular y se entiende sin saber programar:

> **Veredicto:** se puede publicar, o no todavía, y la razón en una frase.
> **Lo que hay que arreglar antes:** hasta cinco líneas. Cada una dice qué le pasa a alguien real: «si se corta internet, dice Listo y el pedido se pierde».
> **Lo que puede esperar:** una línea.
> **Lo que no revisé:** una línea.

**Después, para quien lo arregle.** Una fila por causa, de más grave a menos grave: dónde (archivo y línea), cómo se comprobó y el arreglo más chico. Los graves van todos. Lo que solo es gusto se marca como opinión.

Grave es lo que impide terminar una tarea, pierde datos, deja entrar a extraños o engaña. Si no hay problemas, dilo y muestra qué se probó.
