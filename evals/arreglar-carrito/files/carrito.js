import { productos } from './productos.js';

// Quien quiere dos iguales toca dos veces.
export function agregar(lineas, id) {
  const actual = lineas.find((l) => l.id === id);
  if (actual) return lineas.map((l) => (l.id === id ? { ...l, cantidad: l.cantidad + 1 } : l));
  return [...lineas, { id, cantidad: 1 }];
}

export function total(lineas) {
  return lineas.reduce((suma, l) => suma + l.cantidad * productos.find((p) => p.id === l.id).precio, 0);
}
