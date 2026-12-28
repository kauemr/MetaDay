export function resolveAuthMode(event, session) {
  if (session) return 'cloud';
  if (event === 'SIGNED_OUT') return 'auth';
  return null;
}
