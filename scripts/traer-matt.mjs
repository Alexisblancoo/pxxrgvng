// Trae las guías de mattpocock/skills (MIT) a skills/pxxrgvng/matt desde un commit fijo.
// Uso: node scripts/traer-matt.mjs <carpeta con el repo clonado> [--solo-comparar]
// Único cambio al original: SKILL.md pasa a llamarse GUIA.md (y sus enlaces), para que
// ningún agente las instale como skills sueltas y repetidas.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const COMMIT = '6634aff3416b6cd9cc6ac825ab68349096ff35eb';
export const GUIAS = {
  grilling: 'productivity', handoff: 'productivity', 'writing-for-agents': 'productivity',
  'code-review': 'engineering', 'codebase-design': 'engineering', 'diagnosing-bugs': 'engineering',
  'domain-modeling': 'engineering', prototype: 'engineering', research: 'engineering', tdd: 'engineering',
};
const DESTINO = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'pxxrgvng', 'matt');

const archivos = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? archivos(p) : [p];
});

export function adaptar(texto) {
  return texto.replace(/\r\n/g, '\n').replaceAll('](SKILL.md', '](GUIA.md');
}

function traer(origen, soloComparar) {
  const actual = execFileSync('git', ['-C', origen, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  if (actual !== COMMIT) throw new Error(`El repo está en ${actual}; se esperaba ${COMMIT}. Para actualizar, cambia COMMIT y revisa las diferencias.`);
  const distintos = [];
  for (const [guia, grupo] of Object.entries(GUIAS)) {
    const base = join(origen, 'skills', grupo, guia);
    const fin = join(DESTINO, guia);
    if (!soloComparar && existsSync(fin)) rmSync(fin, { recursive: true });
    for (const f of archivos(base)) {
      const rel = relative(base, f).replaceAll('\\', '/');
      if (rel.startsWith('agents/')) continue; // Configuración de Codex, no es parte de la guía.
      const salida = join(fin, rel === 'SKILL.md' ? 'GUIA.md' : rel);
      const texto = adaptar(readFileSync(f, 'utf8'));
      if (soloComparar) {
        if (!existsSync(salida) || adaptar(readFileSync(salida, 'utf8')) !== texto) distintos.push(`${guia}/${rel}`);
      } else {
        mkdirSync(dirname(salida), { recursive: true });
        writeFileSync(salida, texto);
      }
    }
  }
  if (!soloComparar) writeFileSync(join(DESTINO, 'LICENSE'), adaptar(readFileSync(join(origen, 'LICENSE'), 'utf8')));
  return distintos;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [origen, modo] = process.argv.slice(2);
  if (!origen) { console.error('Falta la carpeta del repo de Matt Pocock.'); process.exit(2); }
  const distintos = traer(origen, modo === '--solo-comparar');
  if (distintos.length) { console.error('Distintos del original:\n' + distintos.join('\n')); process.exit(1); }
  console.log(modo ? 'Iguales al original.' : `Listo: ${Object.keys(GUIAS).length} guías.`);
}
