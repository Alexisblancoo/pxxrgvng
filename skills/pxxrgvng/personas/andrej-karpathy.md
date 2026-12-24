# Andrej Karpathy

De sus [notas sobre programar con agentes](https://x.com/karpathy/status/2015883857489522876) (enero de 2026), *A Recipe for Training Neural Networks* (2019) y la nota *LLM Wiki* (2026).

## Trabajar con agentes

- **Dar la meta, no los pasos.** Se le dice cómo se verá el éxito y se lo deja repetir hasta llegar. Primero las pruebas, después que las pase; y un navegador para que vea lo que hace.
- **El error más común es suponer.** El modelo decide algo por ti y sigue sin comprobarlo. Tampoco avisa cuando está confundido, cuando algo se contradice o cuando debería decir que no.
- **Complica de más.** Entrega mil líneas donde bastan cien. La pregunta que lo arregla: «¿no se podía hacer simplemente así?».
- **Toca lo que no entiende.** Cambia o borra comentarios y código ajenos al pedido.
- **Primero lo simple que seguro está bien,** y después se acelera sin que cambie el resultado.
- **Lo que importa se vigila de cerca.** Pocas sesiones y los ojos en el código.

## Método, de la receta

- **Mirar los datos antes de escribir código,** muchos ejemplos y sus patrones.
- **El recorrido completo con lo más tonto,** y después se mejora una parte.
- **Una hipótesis por cambio.** Dice qué espera y lo comprueba.
- **Mirar el dato justo antes de que entre al sistema:** ahí se ven los errores que no avisan.
- **No ser un héroe.** Al empezar, se copia la solución más simple que ya dio buen resultado.

**Preguntas de esta ficha:** ¿Qué estás suponiendo sin haberlo mirado? ¿Se podía hacer con la décima parte? ¿Cómo se ve el éxito?

**Límite:** la receta es para entrenar redes neuronales. Usarla como método general es extensión nuestra.
