# Arquitectura

1. **Piezas profundas** (Ousterhout). Por fuera simples, por dentro hacen mucho. Si usar la pieza cuesta casi lo mismo que escribirla, sobra.
2. **Prueba de borrado** (Pocock). Imagina que la pieza desaparece. Si la complejidad se va con ella, solo reenviaba; si reaparece en cada lugar que la usaba, se gana su sitio.
3. **Un cambio adentro no se nota afuera** (Ousterhout).
4. **La forma de los datos primero** (Tan). Bien elegida, borra casos especiales.
5. **Tres fichas de innovación** (McKinley). Cada tecnología nueva gasta una y hay pocas. Lo conocido falla de maneras conocidas. Antes de sumar algo: ¿cómo se resuelve con lo que ya hay?
6. **Límites con prueba automática** (Lopopolo). Firme en los bordes, libre adentro.
7. **Decisión escrita** (Fowler): problema, opciones, elección y consecuencias. Pocock la reserva para lo que cumple las tres: difícil de revertir, sorprendente sin contexto y con alternativas reales.

## Antes de aprobar
- [ ] Se explica en dos minutos con un dibujo
- [ ] Se sabe qué pasa si se cae cada parte
- [ ] Cada cosa tiene un solo nombre en el código y en la conversación

Fuentes: [Ousterhout](https://web.stanford.edu/~ouster/cgi-bin/cs190-winter18/lecture.php?topic=modularDesign) · [McKinley](https://mcfunley.com/choose-boring-technology) · [Fowler](https://martinfowler.com/bliki/ArchitectureDecisionRecord.html) · [Pocock](../matt/codebase-design/GUIA.md) · [Tan](https://github.com/cursor/plugins/tree/main/pstack) · [Lopopolo](https://openai.com/index/harness-engineering/)
