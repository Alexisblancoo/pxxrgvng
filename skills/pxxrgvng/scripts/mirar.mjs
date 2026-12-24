#!/usr/bin/env node
// Abre una página en celular y en computadora, saca capturas y anota lo que se puede medir.
// No envía formularios ni toca botones. Usa el Chrome, Edge, Brave o Chromium que ya está instalado.
//
//   node mirar.mjs <dirección o archivo.html> [--guardar carpeta] [--antes carpeta]
//
// Sale con 0 si no hay nada que marcar, con 1 si hay problemas y con 2 si no pudo abrir la página.

import { execFile, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

const VISTAS = {
  celular: { nombre: 'Celular', ancho: 390, alto: 844, movil: true, columnas: 4 },
  computadora: { nombre: 'Computadora', ancho: 1366, alto: 768, movil: false, columnas: 1 },
};
const ALTO_MAXIMO = 16000;
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));
const aLoSumo = (ms, promesa) => {
  let reloj;
  return Promise.race([promesa, new Promise((ok) => { reloj = setTimeout(ok, ms); })]).finally(() => clearTimeout(reloj));
};
const numero = (n, decimales = 1) => n.toLocaleString('es', { maximumFractionDigits: decimales });

const legible = (t) => { try { return decodeURIComponent(t); } catch { return t; } };

class Aviso extends Error {}

// ---------- Lo que corre dentro de la página ----------

function vigilar() {
  window.__mirar = { principal: 0, salto: 0 };
  let inicio = 0, ultimo = 0, suma = 0;
  new PerformanceObserver((lista) => { window.__mirar.principal = lista.getEntries().at(-1).startTime; })
    .observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((lista) => {
    // Sin filtrar por hadRecentInput: aquí nadie tocó nada, y el navegador lo marca igual al fijar el tamaño de la pantalla
    for (const e of lista.getEntries()) {
      const sigue = e.startTime - ultimo < 1000 && e.startTime - inicio < 5000;
      if (!sigue) { inicio = e.startTime; suma = 0; }
      ultimo = e.startTime;
      suma += e.value;
      window.__mirar.salto = Math.max(window.__mirar.salto, suma);
    }
  }).observe({ type: 'layout-shift', buffered: true });
}

// En un equipo lento la página se dibuja bastante después de cargar
async function primerDibujo() {
  for (let i = 0; i < 60 && !performance.getEntriesByType('paint').length; i++) await new Promise((ok) => setTimeout(ok, 50));
}

// Baja como una persona. Muchas secciones aparecen recién cuando el navegador las dibuja, así que en cada paso se espera ese dibujo.
async function recorrer() {
  const pausa = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const fin = performance.now() + 12_000;
  const dibujo = () => Promise.race([new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))), pausa(Math.max(100, Math.min(3000, fin - performance.now())))]);
  for (let y = 0, n = 0; y < document.documentElement.scrollHeight && n < 60; y += innerHeight * 0.8, n++) {
    scrollTo({ top: y, behavior: 'instant' });
    await dibujo();
    await pausa(40);
  }
  for (let i = 0; i < 40 && [...document.images].some((m) => !m.complete); i++) await pausa(50);
  await pausa(300);
  scrollTo({ top: 0, behavior: 'instant' });
  await dibujo();
  await pausa(150);
}

// Deja quieto lo que se mueve, y espera a que se dibuje así: dos capturas de lo mismo tienen que salir iguales.
async function congelar() {
  for (const a of document.getAnimations()) {
    try { a.finish(); } catch { a.pause(); a.currentTime = 0; }
  }
  for (const v of document.querySelectorAll('video')) { v.pause(); v.currentTime = 0; }
  // Sin esto, la captura puede salir antes de que una foto termine de abrirse, y queda un hueco
  const fotos = [...document.images].filter((m) => m.complete && m.naturalWidth);
  for (const m of fotos) m.decoding = 'sync';
  await Promise.race([Promise.allSettled(fotos.map((m) => m.decode())), new Promise((ok) => setTimeout(ok, 5000))]);
  // Con límite: con el equipo cargado, el navegador puede dejar de dibujar y esto no volvería nunca
  await Promise.race([new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))), new Promise((ok) => setTimeout(ok, 2000))]);
  await new Promise((ok) => setTimeout(ok, 100));
}

function medir(movil) {
  const legible = (t) => { try { return decodeURIComponent(t); } catch { return t; } };
  const problemas = [];
  const anotar = (clave, texto, casos) => {
    if (casos.length) problemas.push({ clave, texto, cuantos: casos.length, casos: [...new Set(casos.filter(Boolean))].slice(0, 5) });
  };
  const todos = (selector) => [...document.querySelectorAll(selector)];
  const caja = (e) => e.getBoundingClientRect();
  const seVe = (e) => {
    const c = caja(e);
    return c.width > 1 && c.height > 1 && c.right > 0 && c.bottom + scrollY > 0
      && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  };
  const decorativo = (e) => Boolean(e.closest('[aria-hidden=true], [role=presentation], [role=none]'));
  const corto = (t) => {
    const limpio = t.replace(/\s+/g, ' ').trim();
    return limpio.length > 40 ? `${limpio.slice(0, 39)}…` : limpio;
  };
  const nombre = (e) => corto([
    (e.getAttribute('aria-labelledby') ?? '').split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' '),
    e.getAttribute('aria-label'),
    [...(e.labels ?? [])].map((l) => l.textContent).join(' '),
    e.localName === 'input' && /^(submit|button|reset)$/.test(e.type) ? e.value || e.type : '',
    e.innerText,
    [...e.querySelectorAll('img[alt], [aria-label], svg title')].map((x) => x.alt || x.getAttribute('aria-label') || x.textContent).join(' '),
    e.title,
  ].find((t) => t?.trim()) ?? '');
  const cual = (e) => {
    const n = nombre(e);
    return n ? `«${n}»` : e.localName + (e.id ? `#${e.id}` : [...e.classList].slice(0, 2).map((c) => `.${c}`).join(''));
  };
  const archivo = (e) => (e.src.startsWith('data:') ? 'imagen incrustada' : legible(e.src.split(/[?#]/)[0].split('/').pop()));

  // Base de la página
  if (!document.title.trim()) anotar('titulo', 'La pestaña no tiene título', ['']);
  if (!document.documentElement.lang) anotar('idioma', 'La página no dice en qué idioma está (falta lang)', ['']);
  if (!document.querySelector('h1')) anotar('sin-titular', 'No hay un título principal (h1)', ['']);
  if (movil && !document.querySelector('meta[name=viewport]')) anotar('sin-escala', 'Falta la línea «viewport» y el celular muestra todo achicado', ['']);
  const ids = todos('[id]:not(svg [id])').map((e) => e.id);
  anotar('id-repetido', 'El mismo id está puesto más de una vez, y eso rompe enlaces y etiquetas', ids.filter((id, i) => id && ids.indexOf(id) !== i));

  // Imágenes, enlaces y botones
  anotar('imagen-sin-texto', 'Imágenes sin texto alternativo', todos('img:not([alt])').filter((e) => seVe(e) && !decorativo(e)).map(archivo));
  anotar('imagen-rota', 'Imágenes que no cargan', todos('img[src]').filter((e) => e.complete && !e.naturalWidth).map(archivo));
  const sinDestino = (a) => {
    const h = a.getAttribute('href').trim();
    if (!h || h === '#' || /^javascript:/i.test(h)) return true;
    if (h[0] !== '#' || /^#(top$|[/!])/i.test(h)) return false;
    const id = legible(h.slice(1));
    return !document.getElementById(id) && !document.getElementsByName(id).length;
  };
  anotar('enlace-muerto', 'Enlaces vacíos, o que apuntan a una parte que no existe en la página', todos('a[href]').filter((a) => seVe(a) && sinDestino(a)).map(cual));
  anotar('sin-nombre', 'Botones o enlaces sin nombre: quien usa lector de pantalla no sabe qué son',
    todos('button, a[href], [role=button]').filter((e) => seVe(e) && !decorativo(e) && !nombre(e)).map(cual));

  // Formularios
  const campos = todos('input, select, textarea').filter((e) => !/^(hidden|submit|button|reset|image)$/.test(e.type) && seVe(e));
  anotar('campo-sin-pregunta', 'Campos sin su pregunta escrita afuera',
    campos.filter((e) => !e.labels?.length && !e.getAttribute('aria-label') && !e.getAttribute('aria-labelledby') && !e.title).map((e) => e.name || e.placeholder || e.type));
  if (movil) {
    anotar('campo-chico', 'Campos con letra de menos de 16 px: el iPhone agranda la página al tocarlos',
      campos.filter((e) => !/^(checkbox|radio|range|color|file)$/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.name || cual(e)));
  }
  anotar('borrar-todo', 'Un botón borra todo lo escrito', todos('[type=reset]').filter(seVe).map(cual));

  // Lo que se sale por la derecha
  const ancho = document.documentElement.clientWidth;
  const recortado = (e) => {
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== 'visible') return true;
    return false;
  };
  const salidos = todos('body *').filter((e) => caja(e).right > ancho + 1 && caja(e).left < ancho && seVe(e) && !decorativo(e) && !recortado(e));
  const culpables = salidos.filter((e) => !salidos.includes(e.parentElement));
  if (document.documentElement.scrollWidth > ancho + 1) {
    anotar('desborde', 'La página se sale de la pantalla por la derecha', culpables.map((e) => `${cual(e)} mide ${Math.round(caja(e).width)} px`).concat(culpables.length ? [] : ['']));
  } else {
    anotar('cortado', 'El borde derecho de la pantalla corta esto', salidos.filter((e) => e.matches('img, input, button, a') || [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())).map(cual));
  }

  // Lo que se toca con el dedo: 24 px o espacio alrededor (W3C 2.5.8)
  if (movil) {
    const enFrase = (e) => {
      if (getComputedStyle(e).display !== 'inline') return false;
      let bloque = e.parentElement;
      while (getComputedStyle(bloque).display === 'inline') bloque = bloque.parentElement;
      const enlaces = [...bloque.querySelectorAll('a, button')].map((x) => x.textContent).join('');
      return bloque.textContent.replace(/\s/g, '').length > enlaces.replace(/\s/g, '').length + 3;
    };
    const zona = (e) => {
      const cajas = [e, ...(/^(checkbox|radio)$/.test(e.type) ? e.labels : [])].map(caja);
      const z = { x1: Math.min(...cajas.map((c) => c.left)), y1: Math.min(...cajas.map((c) => c.top)), x2: Math.max(...cajas.map((c) => c.right)), y2: Math.max(...cajas.map((c) => c.bottom)) };
      return { ...z, e, cx: (z.x1 + z.x2) / 2, cy: (z.y1 + z.y2) / 2, chico: z.x2 - z.x1 < 23.5 || z.y2 - z.y1 < 23.5 };
    };
    const zonas = todos('a[href], button, input, select, textarea, summary, [role=button], [role=link], [role=tab], [role=switch], [role=checkbox], [role=radio]')
      .filter((e) => e.type !== 'hidden' && !e.disabled && seVe(e) && !enFrase(e)).map(zona);
    const pegado = (a) => zonas.some((b) => {
      if (a === b || a.e.contains(b.e) || b.e.contains(a.e)) return false;
      if (b.chico && Math.hypot(a.cx - b.cx, a.cy - b.cy) < 24) return true;
      return Math.hypot(Math.max(b.x1 - a.cx, 0, a.cx - b.x2), Math.max(b.y1 - a.cy, 0, a.cy - b.y2)) < 12;
    });
    anotar('toque', 'Cosas para tocar de menos de 24 px y pegadas a otra: el dedo le da a la equivocada', zonas.filter((z) => z.chico && pegado(z)).map((z) => cual(z.e)));
  }

  // Textos: tamaño y contraste
  const textos = todos('body *').filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())
    && !e.closest('script, style, noscript, svg, :disabled, [aria-disabled=true]') && !decorativo(e) && seVe(e));
  anotar('letra-diminuta', 'Letra de menos de 12 px', textos.filter((e) => parseFloat(getComputedStyle(e).fontSize) < 12).map(cual));

  const lienzo = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true });
  const vistos = new Map();
  const rgba = (color) => {
    if (!vistos.has(color)) {
      lienzo.clearRect(0, 0, 1, 1);
      lienzo.fillStyle = color;
      lienzo.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = lienzo.getImageData(0, 0, 1, 1).data;
      vistos.set(color, [r, g, b, a / 255]);
    }
    return vistos.get(color);
  };
  const poner = (arriba, abajo) => {
    const a = arriba[3] + abajo[3] * (1 - arriba[3]);
    return a ? [...[0, 1, 2].map((i) => (arriba[i] * arriba[3] + abajo[i] * abajo[3] * (1 - arriba[3])) / a), a] : [0, 0, 0, 0];
  };
  const luz = (c) => {
    const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const animados = new Set(document.getAnimations().map((a) => a.effect?.target));
  // El color del texto y el de su fondo como llegan al ojo, con las transparencias de todo lo que los contiene
  const colores = (e) => {
    let texto = rgba(getComputedStyle(e).color), abajo = [0, 0, 0, 0];
    for (let p = e; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      const opacidad = Number(s.opacity);
      if ((s.backgroundImage !== 'none' && abajo[3] < 1) || (opacidad < 1 && animados.has(p))) return null;
      const capa = rgba(s.backgroundColor);
      [texto, abajo] = [poner(texto, capa), poner(abajo, capa)].map(([r, g, b, a]) => [r, g, b, a * opacidad]);
    }
    return [texto, abajo].map((x) => poner(x, [255, 255, 255, 1]));
  };
  const porConfirmar = [];
  let sinMedir = 0;
  for (const e of textos) {
    const par = colores(e);
    if (!par) { sinMedir++; continue; }
    const [texto, abajo] = par;
    const s = getComputedStyle(e);
    const [clara, oscura] = [luz(texto), luz(abajo)].sort((a, b) => b - a);
    const razon = (clara + 0.05) / (oscura + 0.05);
    const letra = parseFloat(s.fontSize);
    const minimo = letra >= 24 || (letra >= 18.66 && Number(s.fontWeight) >= 700) ? 3 : 4.5;
    if (razon < minimo - 0.05) {
      const c = caja(e);
      porConfirmar.push({ x: c.left, y: c.top + scrollY, ancho: c.width, alto: c.height, fondo: abajo, caso: `${cual(e)} ${razon.toFixed(1).replace('.', ',')} a 1 (hace falta ${String(minimo).replace('.', ',')})` });
    }
  }

  if (window.__mirar.salto > 0.1) anotar('salto', `La página salta mientras carga: ${window.__mirar.salto.toFixed(2).replace('.', ',')} (la meta es 0,1 o menos)`, ['']);
  return { titulo: document.title, problemas, porConfirmar, sinMedir, alto: document.documentElement.scrollHeight, ...window.__mirar };
}

// Recuerda cómo se ve cada cosa antes de llegar con el teclado, y la compara cuando tiene el foco.
function foco(accion) {
  if (accion === 'antes') document.activeElement?.blur();
  const aspecto = (e) => [e, e.parentElement, ...(e.labels ?? [])].filter(Boolean).map((x) => {
    const s = getComputedStyle(x);
    const borde = s.outlineStyle === 'none' || s.outlineWidth === '0px' ? '' : s.outlineStyle + s.outlineColor + s.outlineWidth;
    return [borde, s.boxShadow, s.borderColor, s.borderWidth, s.backgroundColor, s.color, s.textDecorationLine, s.transform].join('|');
  }).join('/');
  for (const a of document.getAnimations()) try { a.finish(); } catch {}
  if (accion === 'antes') {
    window.__aspecto = new Map([...document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]')].map((e) => [e, aspecto(e)]));
    return null;
  }
  const e = document.activeElement;
  if (!e || e === document.body) return { fin: true };
  if (!window.__aspecto.has(e)) return {}; // un mapa o un video incrustado: se sigue de largo
  const antes = window.__aspecto.get(e);
  if (antes === 'visto') return { fin: true };
  window.__aspecto.set(e, 'visto');
  const nombre = (e.getAttribute('aria-label') || e.innerText || e.name || e.localName).replace(/\s+/g, ' ').trim().slice(0, 40);
  return { invisible: antes === aspecto(e), nombre: `«${nombre}»` };
}

function siguenMoviendose() {
  const seVe = (e) => e?.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  const como = (e) => e.localName + [...e.classList].slice(0, 2).map((c) => `.${c}`).join('');
  return [
    ...document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity && seVe(a.effect.target)).map((a) => como(a.effect.target)),
    ...[...document.querySelectorAll('video')].filter((v) => !v.paused && v.loop && seVe(v)).map(como),
  ];
}

// Corre con la página ya cerrada: arma las hojas para mirar, confirma el contraste y compara con la captura de antes.
async function procesar({ ahora, antes, columnas, porConfirmar }) {
  const abrir = async (base64) => {
    // Con createImageBitmap, Edge a veces no responde nunca
    const imagen = new Image();
    await new Promise((ok, mal) => { imagen.onload = ok; imagen.onerror = () => mal(new Error('No pude abrir la captura.')); imagen.src = `data:image/png;base64,${base64}`; });
    const c = new OffscreenCanvas(imagen.width, imagen.height).getContext('2d', { willReadFrequently: true });
    c.drawImage(imagen, 0, 0);
    return { imagen, c, ancho: imagen.width, alto: imagen.height };
  };
  const a = await abrir(ahora);

  const hojas = [];
  const TRAMO = 1400;
  const tramos = Math.ceil(a.alto / TRAMO);
  for (let i = 0; i < tramos && hojas.length < 8; i += columnas) {
    const cuantos = Math.min(columnas, tramos - i);
    const alto = cuantos === 1 ? Math.min(TRAMO, a.alto - i * TRAMO) : TRAMO;
    const lienzo = Object.assign(document.createElement('canvas'), { width: cuantos * (a.ancho + 12) - 12, height: alto });
    const c = lienzo.getContext('2d');
    c.fillStyle = '#ff00c8';
    c.fillRect(0, 0, lienzo.width, lienzo.height);
    for (let k = 0; k < cuantos; k++) {
      const y = (i + k) * TRAMO;
      const h = Math.min(TRAMO, a.alto - y);
      c.drawImage(a.imagen, 0, y, a.ancho, h, k * (a.ancho + 12), 0, a.ancho, h);
    }
    hojas.push(lienzo.toDataURL('image/png').split(',')[1]);
  }

  const confirmados = porConfirmar.filter(({ x, y, ancho, alto, fondo }) => {
    const [x0, y0] = [Math.max(0, Math.floor(x)), Math.max(0, Math.floor(y))];
    const [w, h] = [Math.min(Math.ceil(ancho), a.ancho - x0), Math.min(Math.ceil(alto), a.alto - y0, 400)];
    if (w < 1 || h < 1) return false;
    const { data } = a.c.getImageData(x0, y0, w, h);
    let iguales = 0;
    for (let i = 0; i < data.length; i += 4) if (Math.abs(data[i] - fondo[0]) + Math.abs(data[i + 1] - fondo[1]) + Math.abs(data[i + 2] - fondo[2]) < 12) iguales++;
    return iguales / (data.length / 4) > 0.4;
  }).map((p) => p.caso);

  let cambio = null;
  if (antes) {
    const b = await abrir(antes);
    const alto = Math.min(a.alto, b.alto);
    const [p, q] = [a, b].map((x) => x.c.getImageData(0, 0, a.ancho, alto).data);
    let distintos = 0, desde = Infinity, hasta = 0;
    // El navegador dibuja a veces el mismo texto una fracción de píxel más abajo: eso no es un cambio.
    // Cuenta solo si el color no entra entre los que la otra captura tiene justo alrededor.
    const cabe = (uno, otro, i) => {
      for (let k = 0; k < 3; k++) {
        let [menor, mayor] = [255, 0];
        for (const dy of [-1, 0, 1]) for (const dx of [-1, 0, 1]) {
          const v = otro[i + (dy * a.ancho + dx) * 4 + k];
          if (v !== undefined) { menor = Math.min(menor, v); mayor = Math.max(mayor, v); }
        }
        if (uno[i + k] < menor - 10 || uno[i + k] > mayor + 10) return false;
      }
      return true;
    };
    for (let i = 0; i < p.length; i += 4) {
      if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 30 && !(cabe(p, q, i) && cabe(q, p, i))) {
        const y = Math.floor(i / 4 / a.ancho);
        distintos++;
        desde = Math.min(desde, y);
        hasta = Math.max(hasta, y);
      }
    }
    cambio = { distintos: distintos / (p.length / 4), desde, hasta, alto: a.alto, altoAntes: b.alto };
  }
  return { hojas, confirmados, cambio };
}

// ---------- Navegador ----------

function buscarNavegador() {
  const enWindows = ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe', 'Chromium/Application/chrome.exe'];
  const lugares = {
    win32: enWindows.flatMap((r) => ['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'].filter((v) => process.env[v]).map((v) => join(process.env[v], r))),
    darwin: ['Google Chrome', 'Microsoft Edge', 'Brave Browser', 'Chromium'].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`),
  }[process.platform] ?? ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'].flatMap((n) => [`/usr/bin/${n}`, `/usr/local/bin/${n}`, `/snap/bin/${n}`]);
  const ruta = [process.env.PXX_NAVEGADOR, ...lugares].find((r) => r && existsSync(r));
  if (!ruta) throw new Aviso('No encontré Chrome, Edge, Brave ni Chromium. Instala uno, o pon su ruta en la variable PXX_NAVEGADOR.');
  return ruta;
}

// Lo que haya quedado de una corrida que se cortó
function barrer() {
  for (const n of readdirSync(tmpdir()).filter((x) => x.startsWith('mirar-perfil-'))) {
    const vieja = join(tmpdir(), n);
    try { if (Date.now() - statSync(vieja).mtimeMs > 3_600_000) rmSync(vieja, { recursive: true, force: true }); } catch {}
  }
}

async function abrirNavegador() {
  barrer();
  const perfil = mkdtempSync(join(tmpdir(), 'mirar-perfil-'));
  const proceso = spawn(buscarNavegador(), [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--disable-background-networking', '--disable-renderer-backgrounding', '--disable-sync', '--mute-audio', '--hide-scrollbars',
    ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []), 'about:blank',
  ], { stdio: 'ignore' });
  const salio = new Promise((ok) => proceso.once('exit', ok));
  // En Windows, matar solo al principal deja vivos a sus ayudantes, y ellos retienen los archivos
  const matar = () => (process.platform === 'win32' ? execFile('taskkill', ['/pid', String(proceso.pid), '/T', '/F'], () => {}) : proceso.kill('SIGKILL'));
  let pedirCierre = matar;
  const cerrar = async () => {
    pedirCierre();
    if (!await aLoSumo(1000, salio.then(() => true))) { matar(); await aLoSumo(10_000, salio); }
    proceso.unref();
    // Windows tarda en soltar los archivos después de cerrar
    await rm(perfil, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }).catch(() => {});
  };
  try {
    const puerto = join(perfil, 'DevToolsActivePort');
    // Mientras el navegador lo escribe, el archivo no existe, está a medias o está bloqueado
    const leerPuerto = () => { try { return readFileSync(puerto, 'utf8'); } catch { return ''; } };
    let listo = '';
    for (let i = 0; !(listo = leerPuerto()).includes('\n'); i++) {
      if (i > 300 || proceso.exitCode !== null) throw new Aviso('El navegador no arrancó.');
      await esperar(50);
    }
    const [numeroDePuerto, camino] = listo.trim().split('\n');
    const ws = new WebSocket(`ws://127.0.0.1:${numeroDePuerto}${camino}`);
    await aLoSumo(10_000, new Promise((ok) => { ws.onopen = ok; ws.onerror = ok; }));
    if (ws.readyState !== WebSocket.OPEN) throw new Aviso('No pude hablar con el navegador.');
    const esperas = new Map();
    const LIMITE = 30_000;
    const oyentes = new Set();
    let ultimo = 0;
    ws.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (!m.id) { for (const f of oyentes) f(m); return; }
      const { ok, mal, reloj } = esperas.get(m.id) ?? {};
      if (!esperas.delete(m.id)) return;
      clearTimeout(reloj);
      if (m.error) mal(new Error(m.error.message)); else ok(m.result);
    };
    ws.onclose = () => {
      for (const { mal, reloj } of esperas.values()) { clearTimeout(reloj); mal(new Aviso('El navegador se cerró antes de terminar.')); }
      esperas.clear();
    };
    const pedir = (method, params = {}, sessionId) => new Promise((ok, mal) => {
      const id = ++ultimo;
      const reloj = setTimeout(() => { esperas.delete(id); mal(new Aviso(`El navegador no respondió en ${LIMITE / 1000} s (${method}).`)); }, LIMITE);
      esperas.set(id, { ok, mal, reloj });
      ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
    pedirCierre = () => pedir('Browser.close').catch(matar);
    return { pedir, oyentes, cerrar };
  } catch (error) {
    await cerrar();
    throw error;
  }
}

async function pestana({ pedir, oyentes }, targetId) {
  const { sessionId } = await pedir('Target.attachToTarget', { targetId, flatten: true });
  const p = (method, params) => pedir(method, params, sessionId);
  const correr = async (funcion, ...datos) => {
    const r = await p('Runtime.evaluate', { expression: `(${funcion})(${datos.map((d) => JSON.stringify(d)).join(',')})`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  };
  const escuchar = (f) => {
    const oyente = (m) => { if (m.sessionId === sessionId) f(m); };
    oyentes.add(oyente);
    return () => oyentes.delete(oyente);
  };
  return { p, correr, escuchar };
}

// ---------- Mirar una vista ----------

async function mirarVista({ p, correr, escuchar }, direccion, vista, antes) {
  const fallas = { codigo: new Set(), red: new Set() };
  const pedidos = new Map();
  let peso = 0, pesado = { bytes: 0 }, cargada = () => {};
  const anotarFalla = (url, motivo) => {
    if (!/^(data|blob|chrome)/.test(url) && !/favicon\.ico$/.test(url)) fallas.red.add(`${legible(url.split(/[?#]/)[0].split('/').pop()) || url} (${motivo})`);
  };
  const dejarDeEscuchar = escuchar(({ method, params }) => {
    if (method === 'Page.loadEventFired') cargada();
    if (method === 'Page.javascriptDialogOpening') p('Page.handleJavaScriptDialog', { accept: params.type === 'beforeunload' }).catch(() => {});
    if (method === 'Runtime.exceptionThrown') fallas.codigo.add((params.exceptionDetails.exception?.description ?? params.exceptionDetails.text).split('\n')[0]);
    if (method === 'Runtime.consoleAPICalled' && params.type === 'error') fallas.codigo.add(params.args.map((a) => a.value ?? a.description ?? '').join(' ').split('\n')[0].slice(0, 120));
    if (method === 'Network.requestWillBeSent') pedidos.set(params.requestId, params.request.url);
    if (method === 'Network.responseReceived' && params.response.status >= 400) anotarFalla(params.response.url, params.response.status);
    if (method === 'Network.loadingFailed' && !params.canceled && !params.blockedReason) anotarFalla(pedidos.get(params.requestId) ?? '', 'sin respuesta');
    if (method === 'Network.loadingFinished') {
      peso += params.encodedDataLength;
      if (params.encodedDataLength > pesado.bytes) pesado = { bytes: params.encodedDataLength, url: pedidos.get(params.requestId) ?? '' };
    }
  });
  const ir = async (otraVez) => {
    const lista = new Promise((ok) => { cargada = ok; });
    // Con un # en la dirección, navegar a la misma no vuelve a cargar la página
    const { errorText } = await (otraVez ? p('Page.reload') : p('Page.navigate', { url: direccion }));
    if (errorText) throw new Aviso(`No pude abrir ${direccion} (${errorText}).`);
    await aLoSumo(20_000, lista);
    await correr(primerDibujo);
    await esperar(700);
  };

  await p('Storage.clearDataForOrigin', { origin: new URL(direccion).origin, storageTypes: 'all' });
  await p('Emulation.setDeviceMetricsOverride', { width: vista.ancho, height: vista.alto, deviceScaleFactor: 1, mobile: vista.movil });
  await p('Emulation.setTouchEmulationEnabled', { enabled: vista.movil });
  await p('Emulation.setFocusEmulationEnabled', { enabled: true });
  await ir();
  await correr(recorrer);
  await correr(congelar);
  const { porConfirmar, problemas, ...datos } = await correr(medir, vista.movil);

  const alto = Math.min(datos.alto, ALTO_MAXIMO);
  const { data: captura } = await p('Page.captureScreenshot', { captureBeyondViewport: true, clip: { x: 0, y: 0, width: vista.ancho, height: alto, scale: 1 } });
  const agregar = (clave, texto, casos) => { if (casos.length) problemas.push({ clave, texto, cuantos: casos.length, casos: [...new Set(casos)].slice(0, 5) }); };

  const una = { peso, pesado }; // lo que pesa una sola carga

  // El teclado y «reducir movimiento» se prueban una vez, en la computadora
  if (!vista.movil) {
    const sinMarca = [];
    await correr(foco, 'antes');
    for (let i = 0; i < 40; i++) {
      for (const type of ['keyDown', 'keyUp']) await p('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await esperar(25);
      const r = await correr(foco, 'ahora');
      if (r.fin) break;
      if (r.invisible) sinMarca.push(r.nombre);
    }
    agregar('foco', 'Con el teclado no se ve dónde estás parado', sinMarca);
    await p('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await ir(true);
    agregar('movimiento', 'Con «reducir movimiento» activado, esto sigue moviéndose', await correr(siguenMoviendose));
  }
  agregar('error-de-codigo', 'Errores de código al abrir', [...fallas.codigo]);
  agregar('no-carga', 'Archivos que no cargan', [...fallas.red]);
  dejarDeEscuchar();

  await p('Page.navigate', { url: 'about:blank' });
  const { hojas, confirmados, cambio } = await correr(procesar, { ahora: captura, antes, columnas: vista.columnas, porConfirmar });
  agregar('contraste', 'Textos que se leen mal por poco contraste', confirmados);
  return { ...datos, ...una, problemas, captura, hojas, cambio };
}

// ---------- Archivos locales ----------

const TIPOS = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm' };

async function resolverDireccion(entrada) {
  if (/^https?:\/\//i.test(entrada)) return { direccion: entrada, cerrar() {} };
  const corte = existsSync(entrada) ? -1 : entrada.indexOf('#');
  const ancla = corte < 0 ? '' : entrada.slice(corte);
  const pedido = resolve(corte < 0 ? entrada : entrada.slice(0, corte));
  const archivo = existsSync(pedido) && statSync(pedido).isDirectory() ? join(pedido, 'index.html') : pedido;
  if (!existsSync(archivo)) throw new Aviso(`No encontré ${entrada}. Pasa una dirección que empiece con http, o la ruta de un archivo .html.`);
  const aqui = process.cwd();
  const raiz = archivo.startsWith(aqui + sep) ? aqui : dirname(archivo);
  const raices = [raiz, dirname(archivo)]; // en un sitio compilado, «/estilo.css» vive junto a la página
  const servidor = createServer((pregunta, respuesta) => {
    try {
      const pedida = decodeURIComponent(new URL(pregunta.url, 'http://x').pathname);
      const interna = relative(raiz, join(raiz, pedida));
      if (interna.split(sep).some((parte) => parte.startsWith('.'))) throw new Error('fuera');
      const ruta = raices.map((r) => join(r, pedida)).find((r) => existsSync(r)) ?? '';
      const datos = readFileSync(statSync(ruta).isDirectory() ? join(ruta, 'index.html') : ruta);
      respuesta.writeHead(200, { 'content-type': `${TIPOS[extname(ruta).toLowerCase()] ?? 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store' });
      respuesta.end(datos);
    } catch { respuesta.writeHead(404).end(); }
  });
  await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
  const camino = relative(raiz, archivo).split(sep).map(encodeURIComponent).join('/');
  return { direccion: `http://127.0.0.1:${servidor.address().port}/${camino}${ancla}`, cerrar: () => { servidor.closeAllConnections(); servidor.close(); } };
}

// ---------- Contar ----------

const linea = ({ texto, cuantos, casos }) => `${texto}${casos.length ? `: ${casos.join(', ')}${cuantos > casos.length ? ` y ${cuantos - casos.length} más` : ''}` : ''}`;

function contarCambio(nombre, vista, vistaAntes) {
  const { distintos, desde, hasta, alto, altoAntes } = vista.cambio;
  const claves = (v) => new Map(v.problemas.map((p) => [p.clave, p]));
  const [ahora, antes] = [claves(vista), claves(vistaAntes)];
  const partes = [];
  if (!distintos && alto === altoAntes) partes.push(`  ${nombre}: quedó idéntica`.replace('Celular: quedó idéntica', 'Celular: quedó idéntico'));
  else partes.push(`  ${nombre}: cambió${distintos ? ` ${distintos < 0.001 ? 'menos del 0,1' : `el ${numero(distintos * 100)}`} %, entre ${numero(desde, 0)} y ${numero(hasta, 0)} px desde arriba` : ''}${alto === altoAntes ? '' : `; ahora mide ${numero(alto, 0)} px de alto y antes ${numero(altoAntes, 0)}`}`);
  for (const [clave, p] of antes) if (!ahora.has(clave)) partes.push(`  Arreglado en ${nombre.toLowerCase()}: ${p.texto}`);
  for (const [clave, p] of ahora) if (!antes.has(clave)) partes.push(`  Nuevo en ${nombre.toLowerCase()}: ${linea(p)}`);
  return partes;
}

async function principal() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { guardar: { type: 'string' }, antes: { type: 'string' } } });
  if (positionals.length !== 1) throw new Aviso('Uso: node mirar.mjs <dirección o archivo.html> [--guardar carpeta] [--antes carpeta]');
  const anterior = values.antes ? join(resolve(values.antes), 'informe.json') : null;
  if (anterior && !existsSync(anterior)) throw new Aviso(`No encontré ${values.antes}/informe.json. Primero mira la página con --guardar ${values.antes}.`);
  const informeAntes = anterior ? JSON.parse(readFileSync(anterior, 'utf8')) : null;

  const { direccion, cerrar } = await resolverDireccion(positionals[0]);
  let navegador;
  try {
    navegador = await abrirNavegador();
    const { targetInfos } = await navegador.pedir('Target.getTargets');
    const pagina = await pestana(navegador, targetInfos.find((t) => t.type === 'page').targetId);
    await Promise.all(['Page', 'Runtime', 'Network'].map((d) => pagina.p(`${d}.enable`)));
    await pagina.p('Network.setCacheDisabled', { cacheDisabled: true });
    await pagina.p('Page.addScriptToEvaluateOnNewDocument', { source: `(${vigilar})()` });
    const carpeta = values.guardar ? resolve(values.guardar) : mkdtempSync(join(tmpdir(), 'mirar-'));
    mkdirSync(carpeta, { recursive: true });
    const informe = { pagina: positionals[0], fecha: new Date().toISOString(), vistas: {} };
    const salida = [];
    const cambios = [];
    const hojas = [];
    for (const [clave, vista] of Object.entries(VISTAS)) {
      const antes = values.antes ? readFileSync(join(resolve(values.antes), `${clave}.png`)).toString('base64') : null;
      const r = await mirarVista(pagina, direccion, vista, antes);
      writeFileSync(join(carpeta, `${clave}.png`), Buffer.from(r.captura, 'base64'));
      r.hojas.forEach((h, i) => {
        writeFileSync(join(carpeta, `${clave}-${i + 1}.png`), Buffer.from(h, 'base64'));
        hojas.push(join(carpeta, `${clave}-${i + 1}.png`));
      });
      salida.push(`${vista.nombre.toUpperCase()}, ${vista.ancho} px de ancho`);
      salida.push(...(r.problemas.length ? r.problemas.map((p) => `  ✗ ${linea(p)}`) : ['  ✓ Nada que marcar']));
      salida.push(`  Datos: mide ${numero(r.alto, 0)} px de alto, pesa ${numero(r.peso / 1e6, 2)} MB, lo principal aparece en ${numero(r.principal / 1000)} s en este equipo${r.sinMedir ? `, ${r.sinMedir} textos sobre foto, degradado o animación sin medir contraste` : ''}`, '');
      const { captura, hojas: _, cambio, pesado, ...resto } = r;
      informe.vistas[clave] = resto;
      if (cambio) cambios.push(...contarCambio(vista.nombre, r, informeAntes.vistas[clave]));
    }
    writeFileSync(join(carpeta, 'informe.json'), JSON.stringify(informe, null, 2));
    if (cambios.length) salida.push('CONTRA LO DE ANTES', ...cambios, '');
    salida.push('Capturas para mirar:', ...hojas.map((h) => `  ${h}`), '', 'Esto cuenta lo que se puede medir. Si se entiende y si se ve bien, se juzga mirando las capturas.');
    console.log(salida.join('\n'));
    return Object.values(informe.vistas).some((v) => v.problemas.length) ? 1 : 0;
  } finally {
    await navegador?.cerrar();
    cerrar();
  }
}

try {
  process.exitCode = await principal();
} catch (error) {
  console.error(error instanceof Aviso || error.code?.startsWith?.('ERR_PARSE_ARGS') ? error.message : error);
  process.exitCode = 2;
}
