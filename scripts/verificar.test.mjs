// Revisa la skill completa: node --test scripts/
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { COMMIT, GUIAS, adaptar } from './traer-matt.mjs';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = join(RAIZ, 'skills', 'pxxrgvng');
const leer = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const listar = (d) => readdirSync(d).flatMap((n) => {
  if (n === '.git' || n === 'node_modules') return [];
  const p = join(d, n);
  return statSync(p).isDirectory() ? listar(p) : [p];
});
const nombre = (p) => relative(RAIZ, p).replaceAll('\\', '/');
const md = listar(RAIZ).filter((p) => p.endsWith('.md'));
const propios = md.filter((p) => !nombre(p).includes('pxxrgvng/matt/'));
const palabras = (t) => t.split(/\s+/).filter(Boolean).length;
const mapa = leer(join(SKILL, 'SKILL.md'));

test('el encabezado de la skill es válido', () => {
  const cab = mapa.match(/^---\n([\s\S]*?)\n---\n/)[1];
  assert.match(cab, /^name: pxxrgvng$/m);
  const desc = cab.match(/^description: (.+)$/m)[1];
  assert.ok(desc.length <= 1024, `la descripción mide ${desc.length}`);
  assert.doesNotMatch(desc, /: |[<>]/, 'sin dos puntos con espacio ni < >: rompen el encabezado');
  // Con muchas skills instaladas, Claude Code recorta la descripción a unas 50 letras. De seis comienzos probados, este fue el que mejor entró.
  assert.ok(desc.startsWith('Úsala ante pedidos de trabajo o decisiones, aunque'), 'si cambias el comienzo, vuelve a probar cuándo entra (pruebas/README.md)');
  // claude.ai rechaza la skill si el encabezado trae otros campos.
  const campos = [...cab.matchAll(/^([\w-]+):/gm)].map((m) => m[1]);
  assert.deepEqual(campos.filter((c) => !['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools'].includes(c)), []);
});

test('los enlaces de los archivos propios llevan a algo que existe', () => {
  const rotos = [];
  for (const p of propios) {
    for (const [, enlace] of leer(p).matchAll(/\]\((?!https?:|#)([^)\s]+)\)/g)) {
      if (!existsSync(resolve(dirname(p), enlace.split('#')[0]))) rotos.push(`${nombre(p)} -> ${enlace}`);
    }
  }
  assert.deepEqual(rotos, []);
});

test('cada ficha, orden y guía se alcanza desde el mapa', () => {
  for (const f of readdirSync(join(SKILL, 'areas'))) assert.ok(mapa.includes(`areas/${f}`), `falta areas/${f}`);
  for (const f of readdirSync(join(SKILL, 'ordenes'))) assert.ok(mapa.includes(`ordenes/${f}`), `falta ordenes/${f}`);
  for (const g of Object.keys(GUIAS)) assert.ok(mapa.includes(`matt/${g}/GUIA.md`), `falta matt/${g}`);
  const personas = leer(join(SKILL, 'personas', 'README.md'));
  for (const f of readdirSync(join(SKILL, 'personas'))) if (f !== 'README.md') assert.ok(personas.includes(f), `falta ${f}`);
});

test('todo sigue corto: el mapa hasta 1000 palabras y cada ficha hasta 400', () => {
  assert.ok(palabras(mapa) <= 1000, `el mapa tiene ${palabras(mapa)}`);
  for (const d of ['areas', 'ordenes', 'personas']) {
    for (const f of readdirSync(join(SKILL, d))) {
      const n = palabras(leer(join(SKILL, d, f)));
      assert.ok(n <= 400, `${d}/${f} tiene ${n}`);
    }
  }
});

test('cada área dice de dónde sale, y sus fuentes están en la lista', () => {
  const fuentes = leer(join(SKILL, 'fuentes.md'));
  for (const f of readdirSync(join(SKILL, 'areas'))) {
    const t = leer(join(SKILL, 'areas', f));
    const pie = t.match(/^Fuentes?: .+$/m);
    assert.ok(pie, `${f} no tiene fuentes`);
    for (const [, url] of pie[0].matchAll(/\]\((https?:[^)]+)\)/g)) assert.ok(fuentes.includes(url), `${f}: ${url} no está en fuentes.md`);
  }
});

test('las guías de Matt Pocock conservan licencia, crédito y nombres', () => {
  assert.match(leer(join(SKILL, 'matt', 'LICENSE')), /Copyright \(c\) \d{4} Matt Pocock/);
  assert.ok(leer(join(RAIZ, 'TERCEROS.md')).includes(COMMIT));
  assert.equal(listar(join(SKILL, 'matt')).filter((p) => p.endsWith('SKILL.md')).length, 0);
  assert.equal(adaptar('ver [x](SKILL.md)\r\n'), 'ver [x](GUIA.md)\n');
});

test('no se cuelan claves, correos ni rutas de una computadora', () => {
  for (const p of listar(RAIZ).filter((f) => /\.(md|json|mjs|yml)$/.test(f) && !nombre(f).includes('pxxrgvng/matt/'))) {
    const t = leer(p);
    assert.doesNotMatch(t, /(sk-|ghp_|gho_|AKIA)[A-Za-z0-9]{12,}/, nombre(p));
    assert.doesNotMatch(t, /[A-Za-z0-9._-]+@[a-z0-9-]+\.(com|net|org|bo)\b/, nombre(p));
    assert.doesNotMatch(t, /[A-Z]:[\\/]Users[\\/]|\/home\/[a-z]/, nombre(p));
  }
});

test('cada caso de evals tiene pedido, evaluadores y archivos en su lugar', () => {
  const E = join(RAIZ, 'evals');
  for (const caso of readdirSync(E).filter((n) => n !== 'results')) {
    const d = join(E, caso);
    assert.match(leer(join(d, 'prompt.md')), /^---\n[\s\S]+?\n---\n\n\S/, `${caso}: pedido`);
    const datos = leer(join(d, 'case.yaml'));
    assert.match(datos, new RegExp(`^name: ${caso}$`, 'm'));
    assert.equal(datos.includes('scaffold_script'), existsSync(join(d, 'files')), `${caso}: archivos`);
    const evaluadores = readdirSync(join(d, 'graders'));
    assert.ok(evaluadores.some((f) => /entra-la-skill/.test(f)), `${caso}: falta comprobar si la skill entra`);
    for (const f of evaluadores) {
      const t = leer(join(d, 'graders', f));
      const tipo = t.match(/^type: (regex|tool_used|llm)$/m)?.[1];
      assert.ok(tipo, `${caso}/${f}: tipo`);
      const patron = t.match(/^(?:pattern|input_match): '(.+)'$/m)?.[1].replaceAll("''", "'");
      if (tipo === 'regex') assert.ok(patron, `${caso}/${f}: patrón`);
      if (patron) assert.doesNotThrow(() => new RegExp(patron), `${caso}/${f}`);
      if (tipo === 'llm') assert.match(t, /PASA si[\s\S]+FALLA si/, `${caso}/${f}: criterio`);
    }
  }
});

test('la versión es la misma en todos lados', () => {
  const p = JSON.parse(leer(join(RAIZ, '.claude-plugin', 'plugin.json')));
  assert.match(p.version, /^\d+\.\d+\.\d+$/);
  assert.equal(leer(join(RAIZ, 'CHANGELOG.md')).match(/^## (\S+)/m)[1], p.version);
  assert.equal(JSON.parse(leer(join(RAIZ, '.claude-plugin', 'marketplace.json'))).plugins[0].name, p.name);
});
