import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAuthMode } from '../src/lib/authMode.js';

test('restauração inicial sem sessão não força a saída do modo demonstração', () => {
  assert.equal(resolveAuthMode('INITIAL_SESSION', null), null);
});

test('sessão autenticada abre o modo conectado', () => {
  assert.equal(resolveAuthMode('INITIAL_SESSION', { user: { id: 'test-user' } }), 'cloud');
  assert.equal(resolveAuthMode('SIGNED_IN', { user: { id: 'test-user' } }), 'cloud');
});

test('logout explícito retorna à tela de autenticação', () => {
  assert.equal(resolveAuthMode('SIGNED_OUT', null), 'auth');
});
