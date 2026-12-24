# Flujo entre agentes

1. **Especificación antes que código** (Osmani). Preguntar hasta aclarar los casos raros.
2. **Lo más simple que sirva** (Anthropic). La complejidad, varios agentes incluidos, se suma solo si se demuestra que mejora el resultado.
3. **Pedazos chicos** (Osmani, Beck). Un cambio, una revisión, y recién el siguiente.
4. **Mapa corto que apunta a lo profundo** (Lopopolo). Un archivo gigante llena el contexto y envejece rápido.
5. **Lo que no está escrito no existe** para el agente (Lopopolo).
6. **Si falla, falta algo** (Lopopolo): una herramienta, una regla o un dato.
7. **Cada error se arregla una vez** (Hashimoto, Cherny). Queda una prueba, un bloqueo o una línea.
8. **Consejo o candado** (Anthropic). Lo que nunca puede fallar se bloquea; una regla escrita se cumple casi siempre.

## Cómo repartir (Anthropic)
| Forma | Cuándo |
|---|---|
| En cadena | Pasos fijos; se puede revisar entre uno y otro |
| Por tipo | Pedidos distintos a especialistas distintos |
| En paralelo | Partes independientes, o varias opiniones |
| Jefe y ejecutores | No se sabe de antemano qué partes harán falta |

## Encargo completo
Meta · archivos · qué no tocar · comando de prueba · ejemplo del resultado · qué hacer si se traba.

Mientras la persona no está: investigar, medir y preparar borradores. Publicar, borrar y gastar espera.

Fuentes: [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) · [Context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) · [Lopopolo](https://openai.com/index/harness-engineering/) · [Hashimoto](https://mitchellh.com/writing/my-ai-adoption-journey) · [Osmani](https://addyosmani.com/blog/ai-coding-workflow/) · [Beck](https://tidyfirst.substack.com/p/augmented-coding-beyond-the-vibes)
El encargo completo es nuestro.
