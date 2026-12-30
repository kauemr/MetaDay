export function resolveAuthMode(event, session) {
  if (session) return 'cloud';
  if (event === 'SIGNED_OUT') return 'auth';
  return null;
}


// INITIAL_SESSION with no session is an empty startup snapshot, not a newer
// sign-in/sign-out action. Allow getSession() to finish reading persisted storage.
export function isAuthRestoreSuperseded(event, session) {
  return event !== 'INITIAL_SESSION' || Boolean(session);
}
