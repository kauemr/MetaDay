import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADULT_AGE_DECLARATION,
  METADAY_PRIVACY_VERSION,
  METADAY_TERMS_VERSION,
  getSignupAgeEligibility
} from '../src/lib/agePolicy.js';

test('pauses new cloud registrations even when an adult age is self-declared', () => {
  const result = getSignupAgeEligibility('adult');
  assert.equal(result.eligible, false);
  assert.match(result.message, /temporariamente pausados/i);
  assert.match(result.message, /não comprova a idade/i);
  assert.equal(ADULT_AGE_DECLARATION, '18_plus_self_declaration_v1');
});

test('blocks children and explains possible privacy and overuse risks without claiming harm', () => {
  const result = getSignupAgeEligibility('child');
  assert.equal(result.eligible, false);
  assert.match(result.message, /crianças com menos de 12 anos/i);
  assert.match(result.message, /exposição/i);
  assert.match(result.message, /riscos possíveis, não danos inevitáveis/i);
});

test('blocks adolescents while age-appropriate safeguards are not ready', () => {
  const result = getSignupAgeEligibility('adolescent');
  assert.equal(result.eligible, false);
  assert.match(result.message, /adolescentes de 12 a 17 anos/i);
  assert.match(result.message, /informações pessoais/i);
});

test('does not allow continuing without selecting an age band', () => {
  assert.equal(getSignupAgeEligibility('').eligible, false);
  assert.equal(getSignupAgeEligibility(null).eligible, false);
});

test('keeps explicit and matching legal document versions', () => {
  assert.equal(METADAY_TERMS_VERSION, '1.3');
  assert.equal(METADAY_PRIVACY_VERSION, '2.3');
});
