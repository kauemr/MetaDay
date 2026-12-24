import test from 'node:test';
import assert from 'node:assert/strict';
import { urlBase64ToUint8Array } from '../src/lib/push.js';

test('converte base64 sem padding para bytes', () => {
  assert.deepEqual([...urlBase64ToUint8Array('AQID')], [1, 2, 3]);
});

test('converte base64url com caracteres seguros para URL', () => {
  assert.deepEqual([...urlBase64ToUint8Array('_____w')], [255, 255, 255, 255]);
});

test('rejeita chave vazia, caracteres inválidos e tamanho impossível', () => {
  assert.throws(() => urlBase64ToUint8Array(''), TypeError);
  assert.throws(() => urlBase64ToUint8Array('abc$'), TypeError);
  assert.throws(() => urlBase64ToUint8Array('A'), TypeError);
});
