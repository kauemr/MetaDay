import test from 'node:test';
import assert from 'node:assert/strict';
import { starter } from '../src/lib/demoData.js';

test('modo demonstração começa com hábitos, meta e objetivo de água', () => {
  assert.equal(starter.habits.length, 2);
  assert.equal(starter.goals.length, 1);
  assert.equal(starter.water, 0);
  assert.equal(starter.target, 2000);
  assert.ok(starter.habits.every(habit => typeof habit.id === 'string' && typeof habit.title === 'string'));
  assert.ok(starter.goals.every(goal => typeof goal.id === 'string' && typeof goal.title === 'string'));
});
