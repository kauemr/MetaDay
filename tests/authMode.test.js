import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAuthMode, isAuthRestoreSuperseded } from '../src/lib/authMode.js';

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


test('INITIAL_SESSION vazio não bloqueia a restauração da sessão persistida', () => {
  assert.equal(isAuthRestoreSuperseded('INITIAL_SESSION', null), false);
});

test('transições reais de autenticação prevalecem sobre uma restauração pendente', () => {
  assert.equal(isAuthRestoreSuperseded('SIGNED_IN', { user: { id: 'test-user' } }), true);
  assert.equal(isAuthRestoreSuperseded('SIGNED_OUT', null), true);
  assert.equal(isAuthRestoreSuperseded('TOKEN_REFRESHED', { user: { id: 'test-user' } }), true);
});
