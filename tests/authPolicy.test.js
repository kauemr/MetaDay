import test from 'node:test';
import assert from 'node:assert/strict';
import { MIN_LOGIN_PASSWORD_LENGTH, MIN_NEW_PASSWORD_LENGTH, isNewPasswordValid } from '../src/lib/authPolicy.js';

test('login mantém o mínimo compatível com contas existentes', () => {
  assert.equal(MIN_LOGIN_PASSWORD_LENGTH, 6);
});

test('novas senhas exigem pelo menos oito caracteres', () => {
  assert.equal(MIN_NEW_PASSWORD_LENGTH, 8);
  assert.equal(isNewPasswordValid('1234567'), false);
  assert.equal(isNewPasswordValid('12345678'), true);
  assert.equal(isNewPasswordValid(''), false);
  assert.equal(isNewPasswordValid(null), false);
});
