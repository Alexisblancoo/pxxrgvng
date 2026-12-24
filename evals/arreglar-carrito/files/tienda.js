import { productos } from './productos.js';
import { agregar, total } from './carrito.js';

const lista = document.querySelector('#lista');
const filtros = document.querySelector('#filtros');
let lineas = JSON.parse(localStorage.getItem('carrito') || '[]');

function pintarCarrito() {
  document.querySelector('#carrito').innerHTML = lineas
    .map((l) => `<li data-linea="${l.id}">${productos.find((p) => p.id === l.id).nombre} x <b>${l.cantidad}</b></li>`)
    .join('');
  document.querySelector('#total').textContent = total(lineas);
}

function pintarLista(categoria) {
  lista.innerHTML = productos
    .filter((p) => categoria === 'todo' || p.categoria === categoria)
    .map((p) => `<article><h3>${p.nombre}</h3><p>Bs ${p.precio}</p><button data-agregar="${p.id}">Agregar</button></article>`)
    .join('');

  lista.addEventListener('click', (evento) => {
    const boton = evento.target.closest('[data-agregar]');
    if (!boton) return;
    lineas = agregar(lineas, boton.dataset.agregar);
    localStorage.setItem('carrito', JSON.stringify(lineas));
    pintarCarrito();
  });
}

filtros.addEventListener('click', (evento) => {
  const boton = evento.target.closest('[data-categoria]');
  if (boton) pintarLista(boton.dataset.categoria);
});

pintarLista('todo');
pintarCarrito();
