import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEGACY_GUEST_STORAGE_KEYS,
  clearLegacyGuestStorage,
  createGuestSessionData
} from '../src/lib/guestSession.js';

test('guest data is fresh, cloned, and never reads persisted values', () => {
  const seed = {
    habits: [{ id: 'h1', title: 'Plan my day', completed: true }],
    goals: [{ id: 'g1', title: 'Learn something', completed: true }],
    target: 2000,
    water: 900
  };

  const first = createGuestSessionData(seed);
  first.habits[0].title = 'Changed in memory';

  const second = createGuestSessionData(seed);
  assert.equal(second.habits[0].title, 'Plan my day');
  assert.equal(second.habits[0].completed, false);
  assert.equal(second.goals[0].completed, false);
  assert.deepEqual(second.habitCompletions, []);
  assert.equal(second.water, 0);
});

test('legacy cleanup removes only known MetaDay demo keys', () => {
  const removed = [];
  const storage = {
    removeItem(key) {
      removed.push(key);
    }
  };

  assert.equal(clearLegacyGuestStorage(storage), true);
  assert.deepEqual(removed, [...LEGACY_GUEST_STORAGE_KEYS]);
  assert.equal(removed.includes('supabase.auth.token'), false);
  assert.equal(removed.includes('metaday-demo-tasks-v1'), true);
});

test('legacy cleanup reports unavailable or blocked browser storage', () => {
  assert.equal(clearLegacyGuestStorage(null), false);
  assert.equal(clearLegacyGuestStorage({}), false);
  assert.equal(clearLegacyGuestStorage({
    removeItem() {
      throw new Error('storage blocked');
    }
  }), false);
});
