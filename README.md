<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/cabra-oscuro.png">
    <img src="assets/cabra.png" width="240" alt="Una cabra muy seria mastica una hoja llena de garabatos">
  </picture>
</p>

<h1 align="center">pxxrgvng</h1>

<p align="center">
  <em>Se come el relleno. Solo baja con pruebas.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/skill-Claude%20Code-111111?style=flat-square" alt="Skill para Claude Code">
  <img src="https://img.shields.io/badge/idioma-espa%C3%B1ol-111111?style=flat-square" alt="En español">
  <img src="https://img.shields.io/badge/licencia-MIT-111111?style=flat-square" alt="Licencia MIT">
</p>

<p align="center"><sub>Español &middot; <a href="README.en.md">English</a></sub></p>

---

Ya la viste. Parada en una pared donde no entra ni una mano, masticando algo que no era comida. Le muestras tu landing con «soluciones innovadoras que transforman tu negocio». Te mira. Mastica. Ya no hay landing: hay una frase que se entiende y un botón que funciona.

pxxrgvng mete esa cabra en tu agente de IA.

Tú pides como hablas: «mejora esto», «se ve raro», «va lento». La cabra mira lo que hay de verdad, aclara qué quieres ver al final, usa el método de alguien que ya resolvió ese problema y no baja hasta tener una prueba.

## Antes y después

Una página de pastelería con 14 fallos puestos a propósito. El mismo modelo, el mismo pedido.

**Sin la cabra** encontró los 14. Este es el primer problema que cuenta:

> `saludo.innerHTML = 'Te recomendó ' + p.get('de');` inserta un parámetro de la URL directo como HTML.

**Con la cabra** también encontró los 14. Este es el primer problema que cuenta:

> Si el servidor rechaza el pedido, la página dice «Listo» igual y el pedido se pierde; si se corta internet no avisa nada, y tocar dos veces el botón duplica el pedido.

| Promedio de dos intentos | Sin | Con |
|---|---|---|
| Fallos encontrados | 14 de 14 | 14 de 14 |
| Palabras hasta saber qué hacer | 880 | 266 |
| Términos técnicos en esa parte | 36 | 0 |

La cabra no ve más fallos que un buen modelo: hace que los entiendas. Lo técnico va después, en una tabla para quien lo arregle, y el informe completo sale más largo. Es una prueba chica, de una página y un modelo, con la versión 1.0.0. También hay seis pedidos más con la 1.1.0, y ahí se ve que casi siempre gasta más tokens. [Respuestas completas y límites](pruebas/README.md).

## La escalera

<p align="center">
  <img src="assets/escalera.svg" width="560" alt="Seis peldaños: 1 mirar qué hay hoy de verdad, 2 entender qué se verá cuando esté bien, 3 elegir la ficha que mejor calce, 4 fijar la prueba y correrla antes de tocar nada, 5 cambiar poco, primero quitar y después agregar, 6 probar en la cosa real y contar lo que faltó.">
</p>

Cada peldaño tiene una condición, y se sube cuando se cumple. En algo chico, toda la subida toma segundos. Si dos intentos con la misma idea fallan, se baja al 1.

## Órdenes

| Orden | Qué hace |
|---|---|
| `/pxxrgvng <lo que quieras>` | Sube la escalera con tu tarea |
| `/pxxrgvng revisar <qué>` | Intenta romperlo. Informa lo que pudo demostrar y no cambia nada |
| `/pxxrgvng debatir <decisión>` | Responde con **una** decisión, el dato que la sostiene y la señal que obligaría a cambiarla |

También entra sola cuando pides mejorar, diseñar, arreglar o revisar algo. Si la instalas como plugin, la orden es `/pxxrgvng:pxxrgvng`.

## Qué trae

**Unos ojos.** [`mirar.mjs`](skills/pxxrgvng/scripts/mirar.mjs) abre tu página en celular y en computadora, saca capturas y anota lo que se puede medir: lo que se sale de la pantalla, textos que no se leen, botones chicos, enlaces muertos, teclado, errores. Después compara con lo de antes y dice si la computadora quedó idéntica. Usa el navegador que ya tienes; solo mira, no envía nada.

```bash
node skills/pxxrgvng/scripts/mirar.mjs mi-pagina.html
```

**14 fichas por tema.** Arquitectura, errores, comprobar, flujo entre agentes, textos y guiones, diseño, componentes, formularios, accesibilidad, movimiento, velocidad, datos, publicar y volver atrás, seguridad.

**Los métodos de gente que sabe.** Andrej Karpathy, Lauren Tan, Boris Cherny y Anthropic, Ryan Lopopolo y OpenAI, Addy Osmani, Matt Pocock, Mitchell Hashimoto, Kent Beck y [trece especialistas más](skills/pxxrgvng/personas/especialistas.md). Son resúmenes de lo que publicaron, con enlace y con [cuánto se leyó de cada texto](skills/pxxrgvng/fuentes.md). Nadie habla en su nombre.

**Diez guías completas de [Matt Pocock](https://github.com/mattpocock/skills)** (MIT) para cuando la ficha corta no alcanza: diagnóstico de errores, pruebas primero, entrevista, prototipos, revisión de código, diseño de piezas, lenguaje del proyecto, investigación, traspaso y cómo escribir para agentes.

## Por qué es tan corta

El mapa tiene menos de mil palabras y cada ficha menos de cuatrocientas. La cabra abre una o dos por tarea y deja el resto en el corral.

OpenAI cuenta que probó [un solo archivo gigante de instrucciones](https://openai.com/index/harness-engineering/) y falló. Anthropic explica que [el contexto es limitado](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents) y que cargar de más empeora lo que el modelo recuerda. Una prueba automática impide que esto engorde.

## Instalar

**Claude Code**, en dos mensajes separados:

```
/plugin marketplace add Alexisblancoo/pxxrgvng
```
```
/plugin install pxxrgvng@pxxrgvng
```

**A mano:** copia la carpeta `skills/pxxrgvng` dentro de `~/.claude/skills/`. Ahí la orden es `/pxxrgvng`.

**Otro agente:** copia [AGENTS.md](AGENTS.md) a tu proyecto. Es la versión de una página.

La skill son textos y un programa, `mirar.mjs`, que pide Node 22 o más nuevo y Chrome, Edge, Brave o Chromium. Sin eso, lo demás funciona igual. La guía de errores de Matt Pocock incluye una plantilla que solo corre si la usas.

**Si tienes muchas skills,** Claude Code recorta sus descripciones para que entren todas. Puedes darles más lugar con `"skillListingBudgetFraction": 0.02` en `~/.claude/settings.json`.

## Enséñale lo tuyo

Crea `~/.claude/pxxrgvng.local.md`, o un `PXXRGVNG.md` en tu proyecto, y anota lo ya decidido:

```markdown
- Los colores no se tocan.
- Todo cambio visual se muestra en captura antes de quedar.
- Mis clientes compran por celular.
```

Eso manda sobre cualquier ficha. Los archivos `.local.md` quedan fuera de git en este repositorio.

## Preguntas

**¿Reemplaza a un programador o a un diseñador?**
No. Te ayuda a pedir mejor y a no aceptar algo sin prueba. Pagos, salud o datos de mucha gente necesitan una revisión especializada.

**¿Los ingenieros participaron?**
No, ni respaldan esto. Leímos lo que publicaron. Si alguno quiere corregir su ficha, que abra un issue.

**¿Puedo agregar una ficha?**
Sí. Lee el texto original, resume con tus palabras, pon el enlace y corre `node --test scripts/*.test.mjs`. Si pasa de cuatrocientas palabras, la cabra se come el resto.

**¿Por qué una cabra?**
Come de todo y no se cae.

**¿Tiene que ver con el grupo de música?**
No.

## Créditos y licencia

[MIT](LICENSE). Lo ajeno, con sus licencias, está en [TERCEROS.md](TERCEROS.md). La estructura de este README se inspira en [ponytail](https://github.com/DietrichGebert/ponytail).
