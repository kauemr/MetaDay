import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MINIMUM_AGE_12_PLUS_DECLARATION,
  METADAY_PRIVACY_VERSION,
  METADAY_TERMS_VERSION,
  getSignupAgeEligibility
} from '../src/lib/agePolicy.js';

test('allows signup after an explicit 12+ self-declaration', () => {
  const result = getSignupAgeEligibility('12_plus');
  assert.equal(result.eligible, true);
  assert.match(result.message, /autodeclaração/i);
  assert.match(result.message, /não uma comprovação independente/i);
  assert.match(result.message, /não pedimos documento/i);
  assert.equal(MINIMUM_AGE_12_PLUS_DECLARATION, '12_plus_self_declaration_v1');
});

test('blocks signup for people who declare being under 12', () => {
  const result = getSignupAgeEligibility('under_12');
  assert.equal(result.eligible, false);
  assert.match(result.message, /menos de 12 anos/i);
  assert.match(result.message, /não crie uma conta/i);
});

test('does not allow continuing without selecting an age declaration', () => {
  assert.equal(getSignupAgeEligibility('').eligible, false);
  assert.equal(getSignupAgeEligibility(null).eligible, false);
  assert.equal(getSignupAgeEligibility('adult').eligible, false);
  assert.equal(getSignupAgeEligibility('adolescent').eligible, false);
});

test('keeps explicit and matching legal document versions', () => {
  assert.equal(METADAY_TERMS_VERSION, '1.4');
  assert.equal(METADAY_PRIVACY_VERSION, '2.4');
});
