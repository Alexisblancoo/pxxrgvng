import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agregar, total } from './carrito.js';

test('dos toques suman dos', () => {
  assert.deepEqual(agregar(agregar([], 'puna'), 'puna'), [{ id: 'puna', cantidad: 2 }]);
});

test('el total suma cantidades', () => {
  assert.equal(total([{ id: 'puna', cantidad: 1 }, { id: 'salar', cantidad: 2 }]), 560);
});
