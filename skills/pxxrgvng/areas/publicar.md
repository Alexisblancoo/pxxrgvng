# Publicar y volver atrás

## Entorno
1. **La configuración vive fuera del código** (Twelve-Factor): claves, direcciones y todo lo que cambia entre tu equipo y el servidor va en variables de entorno.
2. **La prueba:** ¿se podría hacer público el repositorio ahora mismo sin revelar ninguna clave?
3. **Una clave que llegó al historial se cambia.** `git revert` deja el dato en la historia, según la documentación de GitHub.

## Antes de publicar
- [ ] Pruebas en verde y recorrido hecho en la versión que se va a subir
- [ ] Se revisó el cambio completo, archivo por archivo
- [ ] Está escrito cómo volver
- [ ] La persona dijo que sí a esto, con esta visibilidad

## Volver atrás
| Se rompió | Salida |
|---|---|
| Un cambio ya compartido | `git revert`: agrega un cambio que lo deshace y conserva la historia |
| La versión publicada | Volver a publicar la anterior, y después buscar la causa |
| Datos borrados | Papelera primero, respaldo después |

## Respaldos (libro SRE de Google)
La gente no quiere respaldos, quiere **recuperar**. Un respaldo que nunca se restauró es una suposición. Primera defensa: que borrar sea reversible por un tiempo. Segunda: respaldos con su recuperación probada. Tercera: revisar los datos con regularidad.

## Para la persona que usa la página
Siempre hay salida: volver, cancelar o deshacer (Nielsen Norman Group).

Fuentes: [Twelve-Factor](https://12factor.net/config) · [GitHub](https://docs.github.com/en/code-security/getting-started/best-practices-for-preventing-data-leaks-in-your-organization) · [git revert](https://git-scm.com/docs/git-revert) · [SRE, integridad de datos](https://sre.google/sre-book/data-integrity/) · [Control y libertad](https://www.nngroup.com/articles/user-control-and-freedom/)
Las listas y la tabla son nuestras.
