export const LEGACY_GUEST_STORAGE_KEYS = Object.freeze([
  'metaday-demo',
  'metaday-demo-reminders',
  'metaday-demo-tasks-v1',
  'metaday-onboarding-v2-demo'
]);

// Guest-mode data is always freshly created and must remain in React memory only.
export function createGuestSessionData(seed) {
  const habits = Array.isArray(seed?.habits) ? seed.habits.map(habit => ({ ...habit, completed: false })) : [];
  const goals = Array.isArray(seed?.goals) ? seed.goals.map(goal => ({ ...goal, completed: false })) : [];

  return {
    ...seed,
    habits,
    goals,
    habitCompletions: [],
    water: 0
  };
}

export function clearLegacyGuestStorage(storage) {
  if (!storage || typeof storage.removeItem !== 'function') return false;

  let cleared = true;
  for (const key of LEGACY_GUEST_STORAGE_KEYS) {
    try {
      storage.removeItem(key);
    } catch {
      cleared = false;
    }
  }
  return cleared;
}
