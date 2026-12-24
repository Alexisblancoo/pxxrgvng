// Prueba skills/pxxrgvng/scripts/mirar.mjs en un navegador real: node --test scripts/mirar.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const MIRAR = join(RAIZ, 'skills/pxxrgvng/scripts/mirar.mjs');
const temporal = mkdtempSync(join(tmpdir(), 'mirar-prueba-'));
const correr = (...args) => new Promise((ok) => {
  execFile(process.execPath, [MIRAR, ...args], { cwd: temporal, encoding: 'utf8', timeout: 90_000 }, (error, salida, avisos) =>
    ok({ codigo: error ? error.code : 0, salida: salida || avisos, avisos }));
});
const informe = (carpeta) => JSON.parse(readFileSync(join(temporal, carpeta, 'informe.json'), 'utf8'));
const claves = (vista) => vista.problemas.map((p) => p.clave).sort();

test.after(() => rmSync(temporal, { recursive: true, force: true }));

test('encuentra cada falla plantada', async () => {
  const { codigo, salida } = await correr(join(RAIZ, 'pruebas/mirar/rota.html'), '--guardar', 'rota');
  assert.equal(codigo, 1, salida);
  const { celular, computadora } = informe('rota').vistas;
  assert.deepEqual(claves(celular), [
    'borrar-todo', 'campo-chico', 'campo-sin-pregunta', 'contraste', 'desborde', 'enlace-muerto', 'error-de-codigo',
    'id-repetido', 'idioma', 'imagen-rota', 'imagen-sin-texto', 'letra-diminuta', 'no-carga', 'salto', 'sin-nombre', 'sin-titular',
    'titulo', 'toque',
  ]);
  for (const clave of ['foco', 'movimiento']) assert.ok(claves(computadora).includes(clave), `${clave} se prueba en la computadora`);
  for (const clave of ['desborde', 'campo-chico', 'toque']) assert.ok(!claves(computadora).includes(clave), `${clave} es solo del celular`);
  assert.match(salida, /Texto apagado/, 'mide también lo semitransparente');
  assert.match(salida, /«Comprar»/, 'sigue con el teclado después de un mapa incrustado');
  assert.match(salida, /700/, 'dice cuánto mide lo que se sale');
  for (const vista of ['celular', 'computadora']) assert.ok(existsSync(join(temporal, 'rota', `${vista}-1.png`)));
});

test('no inventa fallas en una página sana', async () => {
  const { codigo, salida } = await correr(join(RAIZ, 'pruebas/mirar/sana.html'), '--guardar', 'sana');
  assert.notEqual(codigo, 2, salida);
  const { celular, computadora } = informe('sana').vistas;
  assert.deepEqual([...claves(celular), ...claves(computadora)], [], salida);
  assert.ok(computadora.peso < celular.peso * 1.5, 'cuenta el peso de una sola carga');
  assert.match(salida, /sin medir/, 'avisa de los textos sobre foto o degradado');
  assert.equal(codigo, 0);
});

test('espera a que aparezca lo que aparece al bajar', async () => {
  const { codigo, salida } = await correr(`${join(RAIZ, 'pruebas/mirar/aparece.html')}#final`, '--guardar', 'aparece');
  assert.equal(codigo, 1, salida);
  const { celular, computadora } = informe('aparece').vistas;
  assert.equal(celular.problemas.find((p) => p.clave === 'contraste')?.cuantos, 8, salida);
  assert.ok(claves(computadora).includes('movimiento'), 'recarga aunque la dirección tenga #');
});

test('no se cuelga si la página deja de dibujar', async () => {
  writeFileSync(join(temporal, 'quieta.html'), '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Quieta</title><script>window.requestAnimationFrame = () => 0;</script></head><body><main><h1>Una página que deja de dibujar</h1></main></body></html>');
  const { codigo, salida } = await correr('quieta.html', '--guardar', 'quieta');
  assert.equal(codigo, 0, salida);
});

test('compara con lo de antes', async () => {
  const pagina = join(temporal, 'dist', 'pagina.html');
  mkdirSync(dirname(pagina));
  writeFileSync(join(temporal, 'dist', 'compilado.css'), '.mini { color: #333; }');
  writeFileSync(pagina, readFileSync(join(RAIZ, 'pruebas/mirar/rota.html'), 'utf8').replace('</head>', '<link rel="stylesheet" href="/compilado.css"></head>'));
  const { codigo, salida: primera } = await correr('dist/pagina.html', '--guardar', 'antes');
  assert.equal(codigo, 1, primera);
  assert.doesNotMatch(primera, /compilado\.css/, 'encuentra las rutas que empiezan con / en un sitio compilado');
  writeFileSync(pagina, readFileSync(pagina, 'utf8').replace('</style>', '@media (max-width: 600px) { .fijo { width: auto; } }</style>'));
  const { salida } = await correr('dist/pagina.html', '--guardar', 'despues', '--antes', 'antes');
  assert.match(salida, /Computadora: quedó idéntica/);
  assert.match(salida, /Celular: cambió/);
  assert.match(salida, /Arreglado en celular: .*se sale/);
});

test('explica en simple cuando no puede abrir la página', async () => {
  const { codigo, avisos } = await correr('no-existe.html');
  assert.equal(codigo, 2);
  assert.match(avisos, /No encontré/);
});
