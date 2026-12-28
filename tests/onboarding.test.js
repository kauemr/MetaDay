import test from 'node:test';
import assert from 'node:assert/strict';
import { getSuggestedStarterHabit } from '../src/lib/onboarding.js';

test('sugere um primeiro hábito coerente com o objetivo escolhido', () => {
  assert.equal(getSuggestedStarterHabit('Melhorar nos estudos'), 'Revisar um assunto por 10 minutos');
  assert.equal(getSuggestedStarterHabit('Organizar minha rotina'), 'Escolher três prioridades para hoje');
});

test('usa uma sugestão neutra quando o objetivo ainda não foi escolhido', () => {
  assert.equal(getSuggestedStarterHabit(''), 'Escolher uma prioridade para hoje');
  assert.equal(getSuggestedStarterHabit(null), 'Escolher uma prioridade para hoje');
});
