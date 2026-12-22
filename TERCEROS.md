# Trabajo de otras personas

## Matt Pocock, Skills for Real Engineers

`skills/pxxrgvng/matt/` contiene diez guías de [mattpocock/skills](https://github.com/mattpocock/skills), commit `6634aff3416b6cd9cc6ac825ab68349096ff35eb`. Copyright (c) 2026 Matt Pocock, licencia MIT, copia completa en [skills/pxxrgvng/matt/LICENSE](skills/pxxrgvng/matt/LICENSE).

Único cambio: `SKILL.md` se llama `GUIA.md`, junto con los enlaces que apuntan a él, para que no se instalen como skills repetidas. Se comprueba con:

```bash
git clone https://github.com/mattpocock/skills matt-skills
git -C matt-skills checkout 6634aff3416b6cd9cc6ac825ab68349096ff35eb
node scripts/traer-matt.mjs matt-skills --solo-comparar
```

¿Quieres todas sus skills y sus actualizaciones? Instálalas desde su repositorio.

## Lauren Tan, pstack

Varios principios y las ideas de *sharpen*, *reframe* y *unslop* están adaptados y traducidos de [pstack](https://github.com/cursor/plugins/tree/main/pstack), Copyright (c) 2026 Lauren Tan, licencia MIT:

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## El resto

Las demás fichas resumen con palabras propias textos públicos, con su enlace en [fuentes](skills/pxxrgvng/fuentes.md). Ninguna de las personas nombradas participa ni respalda este proyecto.

La estructura del README está inspirada en [ponytail](https://github.com/DietrichGebert/ponytail).
