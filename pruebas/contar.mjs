// Cuenta cuántos de los 14 fallos menciona cada respuesta y cuánto hay que leer para saber qué hacer.
// node pruebas/contar.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'revisar-pagina', 'respuestas');
const fallos = [
  /CLAVE/, /precio.{0,300}(manipul|alter|cambi|edit|modific)|(manipul|alter|cambi|edit|modific).{0,120}precio/is,
  /innerHTML/, /(dos veces|duplic|doble)/i, /res\.ok|response\.ok/, /Dato inválido/, /<label|etiqueta/i,
  /Borrar todo/, /[`"'«]OK[`"'»]/, /b5b5b5|contraste/i, /outline/, /\balt\b/, /lang=|idioma/, /97 ?%/,
];
const jerga = /XSS|innerHTML|textContent|res\.ok|fetch|endpoint|frontend|backend|try\/catch|DOM\b|aria-|reflow|header|localStorage|<[a-z]+|:focus|rate limiting|antipatr/gi;
const contar = (t) => t.split(/\s+/).filter(Boolean).length;

for (const f of readdirSync(dir).sort()) {
  const t = readFileSync(join(dir, f), 'utf8');
  const corte = t.search(/quien lo arregle/i);
  const persona = corte > 0 ? t.slice(0, corte) : t;
  console.log(`${f}: ${fallos.filter((r) => r.test(t)).length} de 14 fallos, ${contar(t)} palabras, ${contar(persona)} para la persona, ${(persona.match(jerga) || []).length} términos técnicos en esa parte`);
}
