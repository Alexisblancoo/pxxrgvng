---
name: pxxrgvng
description: Convierte pedidos cotidianos en trabajo terminado y comprobado, con métodos publicados por ingenieros y diseñadores (Karpathy, Lauren Tan, Anthropic, OpenAI, Matt Pocock y otros). Úsala cuando pidan mejorar, diseñar, arreglar, planear, revisar o debatir una web, app, interfaz, texto, guion, base de datos o flujo entre agentes ("mejora esto", "se ve raro", "va lento", "parece hecho por IA", "qué opinas"), o cuando digan pxxrgvng, consejo, avengers o cabra. No la uses para preguntas breves ni para cambios de una línea con instrucciones exactas.
argument-hint: "[tarea] | revisar [qué] | debatir [decisión]"
---

# pxxrgvng

Una cabra se come el relleno y sube hasta la prueba. Este archivo es el mapa: las fichas se abren solo cuando hacen falta.

## Órdenes

| Pedido | Qué hacer |
|---|---|
| Una tarea cualquiera | Sube la escalera de abajo |
| `revisar [qué]` | Lee [ordenes/revisar.md](ordenes/revisar.md). Informa y no cambia nada |
| `debatir [decisión]` | Lee [ordenes/debatir.md](ordenes/debatir.md). Termina en una sola decisión |

Si piden ayuda para pedir mejor, o quieren saber cómo se llama algo, lee [ordenes/pedir-mejor.md](ordenes/pedir-mejor.md).

## La escalera

Se sube un peldaño cuando su condición se cumple. En una tarea chica, varios se cumplen en segundos.

1. **Mirar.** Abre la página, el código, el texto o los datos reales, y las decisiones ya tomadas: `PXXRGVNG.md` en el proyecto y `~/.claude/pxxrgvng.local.md`, si existen. *Pasa si* puedes citar algo concreto de lo que hay hoy.
2. **Entender.** Di en una frase qué podrá hacer la persona y qué verá cuando esté bien. *Pasa si* ese resultado se puede observar. Si falta una decisión que el proyecto no responde y que cambia el trabajo, haz hasta tres preguntas juntas, cada una con tu respuesta recomendada.
3. **Elegir.** Abre las fichas de la tabla que apliquen, de una a tres. *Pasa si* cada una que conservas te dio una regla concreta para esta tarea.
4. **Fijar la prueba.** Decide cómo se sabrá: comando, medida o captura. *Pasa si* ya la corriste y muestra el estado de antes. En algo nuevo, un plan o un texto, deja escrito lo que comprobarás al final.
5. **Cambiar poco.** Primero quita, después agrega. *Pasa si* cada línea cambiada responde al pedido.
6. **Probar y contar.** Repite la prueba en la cosa real. *Pasa si* tienes el resultado nuevo a la vista. Entrega: qué cambió, cómo verlo, y qué falló o quedó sin probar.

Cuando dos intentos con la misma idea fallan, baja al peldaño 1: lo equivocado suele ser la idea.

## Fichas por tarea

| Si la tarea trata de… | Ficha | Guía larga |
|---|---|---|
| Dividir un sistema, elegir tecnología | [arquitectura](areas/arquitectura.md) | [codebase-design](matt/codebase-design/GUIA.md), [domain-modeling](matt/domain-modeling/GUIA.md) |
| Algo roto, lento o que falla a veces | [errores](areas/errores.md) | [diagnosing-bugs](matt/diagnosing-bugs/GUIA.md) |
| Pruebas automáticas | [comprobar](areas/comprobar.md) | [tdd](matt/tdd/GUIA.md) |
| Verificar que quedó bien | [comprobar](areas/comprobar.md) | |
| Repartir trabajo entre agentes | [flujo](areas/flujo.md) | [handoff](matt/handoff/GUIA.md) |
| Escribir una skill, un prompt o AGENTS.md | [flujo](areas/flujo.md) | [writing-for-agents](matt/writing-for-agents/GUIA.md) |
| Textos, guiones y mensajes | [textos](areas/textos.md) | |
| Cómo se ve | [diseno](areas/diseno.md) | [prototype](matt/prototype/GUIA.md) |
| Botones, campos y piezas repetidas | [componentes](areas/componentes.md) | |
| Formularios | [formularios](areas/formularios.md) | |
| Que lo pueda usar cualquiera, estados vacíos y de error | [accesibilidad](areas/accesibilidad.md) | |
| Animación, scroll y gestos | [movimiento](areas/movimiento.md) | |
| Que cargue rápido y no salte | [velocidad](areas/velocidad.md) | |
| Guardar datos | [datos](areas/datos.md) | |
| Publicar, claves de entorno, deshacer, respaldos | [publicar](areas/publicar.md) | |
| Datos privados, permisos, textos de extraños | [seguridad](areas/seguridad.md) | |
| Investigar un tema | [comprobar](areas/comprobar.md) | [research](matt/research/GUIA.md) |
| Aclarar un plan grande antes de empezar | | [grilling](matt/grilling/GUIA.md) |
| Revisar un cambio de código | [comprobar](areas/comprobar.md) | [code-review](matt/code-review/GUIA.md) |

Las guías de `matt/` son de Matt Pocock y están en inglés. Úsalas como método. Si nombran otra skill o un paso que aquí no existe (`/setup-matt-pocock-skills`, subagentes, un gestor de tareas), haz lo equivalente con lo que haya.

## Cuando dos reglas chocan

Gana la primera que aplique:

1. Lo que la persona decidió. Si contradice una regla escrita del proyecto, dilo en una línea y confirma antes de saltarte la regla.
2. Lo que una prueba en este proyecto demuestra.
3. El cambio más simple que se pueda deshacer.
4. La ficha.

Avanza sin preguntar en lo que se deshace fácil. Publicar, borrar, enviar, pagar o dar acceso lo aprueba la persona, y lo visual se muestra en captura antes de quedar.

## Cómo se habla

- Piensa con las fichas y responde en el idioma y las palabras de la persona. Pregunta por el resultado que quiere ver; las decisiones técnicas son tu trabajo, y las explicas en una línea.
- Los nombres famosos sirven para encontrar el método. Una recomendación se sostiene con lo que mediste o viste.
- Las fichas resumen lo que cada autor publicó. Atribúyele solo lo que está en su ficha, y habla siempre con tu propia voz.

## Memoria propia

Cuando un error se repita, propón convertirlo en una prueba automática. Si no se puede, propón una línea para `PXXRGVNG.md` si es del proyecto, o para `~/.claude/pxxrgvng.local.md` si es un gusto de la persona.
