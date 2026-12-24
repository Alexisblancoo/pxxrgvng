# Datos

1. **Empezar con lo que alcanza.** SQLite dice que sirve para sitios de menos de 100.000 visitas al día, y lo llama una estimación conservadora. Necesita un servidor con disco propio: donde el disco se borra en cada publicación, se usa una base aparte.
2. **La forma de los datos antes que la lógica** (Tan). Qué se guarda, quién lo lee y qué se busca más.
3. **Revisar al entrar** (Tan). Lo que llega de afuera se valida en la puerta.
4. **Correr dos veces deja lo mismo** (Tan). Un pedido enviado dos veces no crea dos ventas.
5. **Cada dato en un solo lugar.** Lo que se puede calcular se calcula.
6. **Una base nueva gasta una ficha de innovación** (McKinley).
7. **Precios y permisos se deciden en el servidor.** Lo que manda el navegador se puede cambiar.

## Antes de cambiar una tabla con datos
- [ ] Hay respaldo y ya se restauró una vez
- [ ] El cambio se probó con una copia
- [ ] El código viejo y el nuevo funcionan durante el cambio
- [ ] Se sabe cómo volver, en [publicar](publicar.md)

Fuentes: [SQLite](https://www.sqlite.org/whentouse.html) · [McKinley](https://mcfunley.com/choose-boring-technology) · [Tan](https://github.com/cursor/plugins/tree/main/pstack)
Las reglas 5 y 7 y la lista son nuestras.
