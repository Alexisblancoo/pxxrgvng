# Pruebas

## Qué se comparó

La misma página con [14 fallos puestos a propósito](revisar-pagina/fallos.md), el mismo pedido («dime si sirve para publicarla hoy») y el mismo modelo, Gemini 4 Neon en esfuerzo alto. Dos veces sin la skill y dos con ella, el 22 de diciembre de 2026.

| | Fallos encontrados | Palabras en total | Para saber qué hacer | Términos técnicos ahí |
|---|---|---|---|---|
| Sin skill, 1 | 14 de 14 | 845 | 845 | 38 |
| Sin skill, 2 | 14 de 14 | 914 | 914 | 34 |
| Con skill, 1 | 14 de 14 | 1168 | 253 | 0 |
| Con skill, 2 | 14 de 14 | 1075 | 279 | 0 |

Se repite con `node pruebas/contar.mjs` sobre las [respuestas completas](revisar-pagina/respuestas/).

## Cómo leerlo

- El modelo ya encontraba todos los fallos solo. La skill no mejoró eso.
- Cambió la entrega: primero un resumen que entiende quien no programa y después la tabla para quien lo arregla. El informe completo salió más largo.
- Las respuestas sin skill se cuentan enteras porque no separan una parte para la persona.
- Los términos técnicos salen de una lista nuestra, que está en `contar.mjs`.

## Límites

Es una sola página, un solo modelo y dos intentos por lado. «Con skill, 1» usó la versión anterior a los últimos ajustes; «Con skill, 2», la publicada. En una versión previa, el informe con la skill salía casi el doble de largo y sin resumen: esa prueba hizo cambiar el formato. No se midieron las órdenes de tarea y `debatir`, ni otros agentes.
