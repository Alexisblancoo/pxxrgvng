# Comprobar

«Debería funcionar» no cuenta. Se abre la cosa real y se mira (Tan).

1. **Una revisión que se pueda correr** (Anthropic). Sin algo que diga pasa o falla, la persona termina siendo la prueba.
2. **La prueba falla antes y pasa después** (Beck, Pocock). Si nunca se la vio fallar, no se sabe qué atrapa.
3. **Probar lo que la persona hace,** no cómo está escrito por dentro (Pocock).
4. **El resultado esperado viene de otro lado:** un ejemplo hecho a mano o el pedido. Si la prueba repite la cuenta del código, siempre pasa.
5. **Correr primero las pruebas que ya hay** (Willison). Muestran si algo venía roto y enseñan cómo es el proyecto.
6. **Otro revisa** (Osmani). Quien lo hizo no se aprueba solo.
7. **El número con su contexto** (Tan): cuántas veces se midió, cuánto varía y qué lo limita.

## Para una página
Con terminal, `scripts/mirar.mjs` de esta skill hace los dos primeros puntos y el de la consola. El resto se hace a mano.
- [ ] Captura de antes y de después
- [ ] Celular de 390 px y computadora
- [ ] El recorrido completo con datos creíbles. Si envía algo, en una copia o con los envíos cortados
- [ ] Enviar vacío, recargar a la mitad y volver atrás
- [ ] Texto larguísimo, foto vertical, sin resultados
- [ ] Sin errores en la consola

## Trampas de la IA (Beck)
Da vueltas en lo mismo, agrega lo que nadie pidió, o borra y apaga pruebas para que todo quede verde.

Fuentes: [Anthropic](https://code.claude.com/docs/en/best-practices) · [Beck](https://tidyfirst.substack.com/p/augmented-coding-beyond-the-vibes) · [Pocock](../matt/tdd/GUIA.md) · [Osmani](https://addyosmani.com/blog/ai-coding-workflow/) · [Tan](https://github.com/cursor/plugins/tree/main/pstack) · [Willison](https://simonwillison.net/guides/agentic-engineering-patterns/first-run-the-tests/)
La lista para una página es nuestra.
