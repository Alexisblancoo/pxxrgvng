# Cambios

## 1.1.0

Cada cambio responde a algo que falló al probar la versión anterior. Los resultados están en [pruebas](pruebas/README.md).

**Nuevo**
- `mirar.mjs`: abre una página en celular y en computadora, saca capturas, anota lo que se puede medir y compara con lo de antes. Usa el navegador ya instalado y no necesita instalar nada más.
- Nueve casos de prueba en `evals/`, en el formato de `claude plugin eval`.
- Notas de Karpathy sobre programar con agentes, medidas de letra de Butterick y una regla de Willison, leídas en el original.

**Mejor**
- El mensaje final tiene forma fija: lo que ya se puede hacer, lo que cambió, cómo verlo y lo que falta. Antes salía largo y técnico.
- `debatir` responde con la decisión primero, en unas 150 palabras. Antes contaba el debate entero y dejaba la decisión al final.
- Se abre una ficha por tarea, dos como mucho. Antes podían ser tres.
- La descripción empieza distinto. Con muchas skills instaladas, Claude Code la recorta a unas 50 letras; de seis comienzos probados quedó el que mejor hizo entrar la skill.
- «¿Qué opinas?» y «¿tiene fallas?» solo revisan: no cambian nada.

**Corregido**
- Las pruebas de formularios se hacen en una copia o con los envíos cortados. Antes no lo decía y podían mandar pedidos falsos.
- Lo que expone datos o puede perderlos se avisa antes, aunque la persona lo haya pedido.
- SQLite se recomienda solo donde el disco no se borra.
- Unas veinte reglas que no decían exactamente lo mismo que su fuente.
- Boris Cherny ya no usa el modo plan, y Addy Osmani trabaja ahora en Anthropic.
- El encabezado tenía un campo que claude.ai no acepta.

## 1.0.0

Primera versión: el mapa, 14 fichas por tema, los métodos por persona, tres órdenes y diez guías de Matt Pocock.
