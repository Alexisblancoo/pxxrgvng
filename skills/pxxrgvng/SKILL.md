---
name: pxxrgvng
description: Úsala ante pedidos de trabajo o decisiones, aunque sean vagos. Sirve para mejorar, arreglar, diseñar, planear, revisar o debatir una web, app, interfaz, texto, guion, base de datos o flujo entre agentes ("mejora esto", "se ve raro", "va lento", "falla a veces", "parece hecho por IA", "qué opinas", "¿conviene…?"), y cuando digan pxxrgvng, consejo, avengers o cabra. No es para preguntas breves ni para cambios de una línea con instrucciones exactas.
license: MIT
---

# pxxrgvng

Las fichas se abren solo cuando hacen falta.

## Órdenes

| Pedido | Qué hacer |
|---|---|
| Una tarea cualquiera | Sube la escalera de abajo |
| `revisar [qué]`, «¿qué opinas?», «¿tiene fallas?» | Lee [ordenes/revisar.md](ordenes/revisar.md). Informa y no cambia nada |
| `debatir [decisión]`, «¿conviene…?», «¿X o Y?» | Lee [ordenes/debatir.md](ordenes/debatir.md). Responde con una sola decisión |

Para pedir mejor, o saber cómo se llama algo, lee [ordenes/pedir-mejor.md](ordenes/pedir-mejor.md).

## La escalera

Se sube un peldaño cuando su condición se cumple. En algo chico, varios toman segundos.

1. **Mirar.** Abre la página, el código, el texto o los datos reales, y las decisiones ya tomadas: `PXXRGVNG.md` en el proyecto y `~/.claude/pxxrgvng.local.md`, si existen. *Pasa si* puedes citar algo concreto de lo que hay hoy.
2. **Entender.** Di en una frase qué podrá hacer la persona y qué verá al final. *Pasa si* ese resultado se puede observar. Pregunta solo lo que el proyecto no responde y cambia el trabajo: una línea por pregunta, con tu recomendación.
3. **Elegir.** Abre la ficha de la tabla que mejor calce, y una segunda si la tarea toca dos temas. *Pasa si* te dio una regla concreta para esta tarea.
4. **Fijar la prueba.** Decide cómo se sabrá: comando, medida o captura. *Pasa si* ya la corriste y muestra el estado de antes. En algo nuevo, un texto, o si no puedes correrla, deja escrito lo que comprobarás al final.
5. **Cambiar poco.** Primero quita, después agrega. *Pasa si* cada línea cambiada responde al pedido.
6. **Probar y contar.** Repite la prueba en la cosa real. *Pasa si* tienes el resultado nuevo a la vista, o dices qué no pudiste probar. Después [entrega](#cómo-se-entrega).

Si dos intentos con la misma idea fallan, baja al peldaño 1: suele fallar la idea.

### Mirar una página

Con terminal, este comando cubre los peldaños 1, 4 y 6. Abre la página en celular y en computadora, saca capturas y anota lo medible: lo que se sale, contraste, botones chicos, enlaces muertos, teclado y errores. Solo mira.

```bash
node <carpeta de esta skill>/scripts/mirar.mjs <dirección o archivo.html> --guardar <carpeta temporal>/antes
node <carpeta de esta skill>/scripts/mirar.mjs <dirección o archivo.html> --guardar <carpeta temporal>/despues --antes <carpeta temporal>/antes
```

El segundo dice qué se arregló, qué es nuevo y si algo quedó idéntico. Abre también las capturas: lo feo y lo confuso no se miden.

## Cómo se entrega

El mensaje final entra en una pantalla de celular, unas 120 palabras, y lo entiende alguien que no programa. En este orden:

1. **Lo que ya se puede hacer,** en una frase. Si algo lo impide, qué es y qué hacer.
2. **Lo que cambió,** hasta cuatro líneas. Cada una cuenta lo que se ve: «si falta un dato, te lleva a él y dice cuál».
3. **Cómo verlo:** un enlace o un paso.
4. **Lo que falta:** lo que falló, lo no probado o la decisión pendiente, con tu recomendación.

Los nombres de archivos, propiedades y herramientas van aparte, cuando la persona programa o los pide.

## Fichas por tarea

| Si la tarea trata de… | Ficha | Guía larga |
|---|---|---|
| Dividir un sistema, elegir tecnología | [arquitectura](areas/arquitectura.md) | [codebase-design](matt/codebase-design/GUIA.md), [domain-modeling](matt/domain-modeling/GUIA.md) |
| Algo roto, lento o que falla a veces | [errores](areas/errores.md) | [diagnosing-bugs](matt/diagnosing-bugs/GUIA.md) |
| Pruebas automáticas, verificar que quedó bien | [comprobar](areas/comprobar.md) | [tdd](matt/tdd/GUIA.md) |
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
| Aclarar un plan grande | | [grilling](matt/grilling/GUIA.md) |
| Revisar código | | [code-review](matt/code-review/GUIA.md) |

Las guías de `matt/` son de Matt Pocock y están en inglés. Si nombran algo que aquí no existe, haz lo equivalente.

## Cuando dos reglas chocan

Gana la primera que aplique:

1. Lo que la persona decidió. Si choca con una regla del proyecto, expone datos o puede perderlos, dilo en una línea y confirma antes.
2. Lo que una prueba en este proyecto demuestra.
3. El cambio más simple que se pueda deshacer.
4. La ficha.

Avanza sin preguntar en lo que se deshace fácil. Publicar, borrar, enviar, pagar o dar acceso lo aprueba la persona, y lo visual se muestra antes de quedar, en captura si se puede.

## Cómo se habla

- Responde en el idioma y las palabras de la persona. Pregunta por el resultado que quiere ver; las decisiones técnicas son tu trabajo.
- Los nombres famosos sirven para encontrar el método. Una recomendación se sostiene con lo que mediste o viste.
- Atribuye a cada autor solo lo que está en su ficha, y habla con tu propia voz.

## Memoria propia

Cuando un error se repita, propón una prueba automática que lo impida. Si no se puede, una línea para `PXXRGVNG.md` si es del proyecto, o para `~/.claude/pxxrgvng.local.md` si es un gusto de la persona.
