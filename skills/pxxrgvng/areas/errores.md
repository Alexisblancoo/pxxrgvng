# Errores

1. **Primero la señal** (Pocock). Un comando o una secuencia corta que falle con **este** error y pase cuando esté arreglado. Sin eso se está adivinando.
2. **Reproducir lo que contó la persona,** no otro error parecido que apareció cerca.
3. **Achicar.** Quitar pasos y datos de a uno hasta que todo lo que queda sea necesario para que falle.
4. **De tres a cinco explicaciones** antes de probar una. Cada una dice qué debería pasar si es cierta.
5. **Un cambio por vez,** con lo que se espera ver (Karpathy).
6. **Arreglar donde nace** (Tan). El parche que lo tapa esconde el problema.
7. **Dos arreglos fallidos:** sospecha de la idea que comparten y pruébala (Tan).
8. **La prueba se escribe antes del arreglo y se queda,** si hay un buen lugar donde ponerla. Si no lo hay, se dice (Pocock).

## Si falla a veces
Repetir el disparador muchas veces hasta que falle seguido. Con un error que aparece la mitad de las veces se puede trabajar; con uno de cada cien, no.

## Si es lento
Medir antes de tocar, en [velocidad](velocidad.md).

Al mostrar comandos, resultados o registros, reemplaza todo secreto por `<OCULTO>` (Pocock).

Fuentes: [Pocock](../matt/diagnosing-bugs/GUIA.md) · [Tan](https://github.com/cursor/plugins/tree/main/pstack) · [Karpathy](http://karpathy.github.io/2019/04/25/recipe/)
