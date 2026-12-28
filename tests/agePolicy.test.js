import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADULT_AGE_DECLARATION,
  METADAY_PRIVACY_VERSION,
  METADAY_TERMS_VERSION,
  getSignupAgeEligibility
} from '../src/lib/agePolicy.js';

test('permite iniciar cadastro apenas com declaração de 18 anos ou mais', () => {
  assert.deepEqual(getSignupAgeEligibility('adult'), { eligible: true, message: '' });
  assert.equal(ADULT_AGE_DECLARATION, '18_plus_self_declaration_v1');
});

test('bloqueia cadastro de menores enquanto o fluxo de responsável não existe', () => {
  const result = getSignupAgeEligibility('minor');
  assert.equal(result.eligible, false);
  assert.match(result.message, /menores de 18 anos ainda não está disponível/i);
  assert.match(result.message, /responsáveis/i);
});

test('não permite continuar sem selecionar a faixa etária', () => {
  assert.equal(getSignupAgeEligibility('').eligible, false);
  assert.equal(getSignupAgeEligibility(null).eligible, false);
});

test('mantém versões explícitas dos documentos legais', () => {
  assert.equal(METADAY_TERMS_VERSION, '1.1');
  assert.equal(METADAY_PRIVACY_VERSION, '2.1');
});
