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

test('bloqueia crianças menores de 12 anos e informa riscos possíveis sem afirmar dano inevitável', () => {
  const result = getSignupAgeEligibility('child');
  assert.equal(result.eligible, false);
  assert.match(result.message, /crianças com menos de 12 anos/i);
  assert.match(result.message, /exposição/i);
  assert.match(result.message, /riscos possíveis, não danos inevitáveis/i);
});

test('bloqueia adolescentes de 12 a 17 anos enquanto faltam proteções próprias', () => {
  const result = getSignupAgeEligibility('adolescent');
  assert.equal(result.eligible, false);
  assert.match(result.message, /adolescentes de 12 a 17 anos/i);
  assert.match(result.message, /responsável/i);
});

test('não permite continuar sem selecionar a faixa etária', () => {
  assert.equal(getSignupAgeEligibility('').eligible, false);
  assert.equal(getSignupAgeEligibility(null).eligible, false);
});

test('mantém versões explícitas dos documentos legais', () => {
  assert.equal(METADAY_TERMS_VERSION, '1.2');
  assert.equal(METADAY_PRIVACY_VERSION, '2.2');
});
