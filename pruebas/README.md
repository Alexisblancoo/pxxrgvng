# Pruebas

## Seis pedidos, versión 1.1.0

El 24 de diciembre de 2026 se dieron los mismos seis pedidos a Gemini 4 Neon en esfuerzo alto: sin la skill, con la 1.0.0 y con la 1.1.0. Están en [`evals/`](../evals), escritos como habla la gente. Un programa abrió cada resultado en un navegador y contó cuántos controles cumplía.

| Pedido | Sin skill | 1.0.0 | 1.1.0 |
|---|---|---|---|
| Un formulario que nadie entiende | 13 de 15 | 15 de 15 | 15 de 15 |
| Un carrito que a veces suma doble | 6 de 7 | 7 de 7 | 7 de 7 |
| Una portada con textos vacíos | 7 de 8 | 8 de 8 | 8 de 8 |
| Una página tosca en celular | 10 de 11 | 10 de 11 | 10 de 11 |
| Publicar con una clave a la vista | 5 de 5 | 5 de 5 | 5 de 5 |
| ¿Paso la tienda a Rust? (dos intentos) | 4 de 5 | 4 de 5 | 5 de 5 |

| Palabras del mensaje final | Sin skill | 1.0.0 | 1.1.0 |
|---|---|---|---|
| Formulario | 314 | 463 | 145 |
| Carrito | 74 | 239 | 113 |
| Portada | 142 | 299 | 142 |
| Celular | 206 | 406 | 133 |
| Clave a la vista | 334 | 455 | 203 |
| Rust (promedio de dos) | 477 | 971 | 163 |

### Qué mejora y qué no

- **Mejora la entrega.** El mensaje llega sin términos técnicos. Salió más corto que sin la skill en cuatro de los seis pedidos.
- **Mejora algunos descuidos.** Sin la skill, tocar dos veces enviaba dos pedidos, y se cambiaron partes de la página que nadie pidió.
- **No siempre deja una prueba.** En el carrito, la 1.1.0 dejó una prueba para que la falla no vuelva en uno de tres intentos, contando los dos modelos. En los otros dos avisó que faltaba.
- **No mejora todo.** En la página de celular quedó igual: en los tres casos hubo algo para tocar de menos de 44 px.
- **Cuesta más.** Usó entre 1,2 y 2 veces los tokens de no usarla, y tardó más en cuatro de los seis.
- **La 1.0.0 empeoraba los debates:** contaba todo y dejaba la decisión para el final. Por eso cambió.

### Con otro modelo

Dos de los pedidos se repitieron con Claude Sonnet 5.5 en esfuerzo alto, un intento por versión y ya con el texto final:

| Pedido | Sin skill | 1.1.0 |
|---|---|---|
| Carrito, controles | 6 de 7 | 6 de 7 |
| Carrito, palabras | 131 | 143 |
| Rust, palabras | 424 | 211 |

En los dos arregló o decidió lo mismo con y sin la skill. Cambió cómo lo contó.

## Cuándo entra sola

Con muchas skills instaladas, Claude Code recorta las descripciones a unas 50 letras. Se dieron 42 pedidos sueltos (24 en los que debía entrar y 18 en los que no) a dos modelos, junto a la lista de otras skills instaladas, y se preguntó cuál usarían.

De los seis comienzos probados quedó «Úsala ante pedidos de trabajo o decisiones, aunque sean vagos»: entró en 43 de las 48 veces que debía y en ninguna de las que no. El peor de los comparados con todos los pedidos entró en 29. El comienzo de la 1.0.0 se probó solo con la primera mitad: 19 de 28, contra 23 de 28 del nuevo. Es una pregunta a un modelo, no una medida del uso real.

## Límites

Casi todo es un intento por versión y con un solo modelo: sirve para encontrar fallas, no para prometer porcentajes. Los pedidos y los controles los escribió quien hizo la skill. La tabla de los seis pedidos se midió antes de corregir frases sueltas que señalaron tres revisores. Con el texto final se repitieron tres pedidos.

## Una revisión, versión 1.0.0

La misma página con [14 fallos puestos a propósito](revisar-pagina/fallos.md), el mismo pedido («dime si sirve para publicarla hoy») y el mismo modelo, Gemini 4 Neon en esfuerzo alto. Dos veces sin la skill y dos con ella, el 22 de diciembre de 2026.

| | Fallos encontrados | Palabras en total | Para saber qué hacer | Términos técnicos ahí |
|---|---|---|---|---|
| Sin skill, 1 | 14 de 14 | 845 | 845 | 38 |
| Sin skill, 2 | 14 de 14 | 914 | 914 | 34 |
| Con skill, 1 | 14 de 14 | 1168 | 253 | 0 |
| Con skill, 2 | 14 de 14 | 1075 | 279 | 0 |

Se repite con `node pruebas/contar.mjs` sobre las [respuestas completas](revisar-pagina/respuestas/).

### Cómo leerlo

- El modelo ya encontraba todos los fallos solo. La skill no mejoró eso.
- Cambió la entrega: primero un resumen que entiende quien no programa y después la tabla para quien lo arregla. El informe completo salió más largo.
- Las respuestas sin skill se cuentan enteras porque no separan una parte para la persona.
- Los términos técnicos salen de una lista nuestra, que está en `contar.mjs`.

### Límites

Es una sola página, un solo modelo y dos intentos por lado. «Con skill, 1» usó la versión anterior a los últimos ajustes; «Con skill, 2», la publicada. En una versión previa, el informe con la skill salía casi el doble de largo y sin resumen: esa prueba hizo cambiar el formato.
