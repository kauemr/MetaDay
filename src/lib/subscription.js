export function hasPremiumAccess(profile, now = Date.now()) {
  if (!profile || profile.plan !== 'premium') return false;
  if (profile.premium_access_override === true) return true;

  const activeUntil = Date.parse(profile.subscription_period_end || '');
  if (
    profile.subscription_status === 'active' &&
    Number.isFinite(activeUntil) &&
    activeUntil > now
  ) {
    return true;
  }

  const graceUntil = Date.parse(
    profile.grace_period_end ||
    (Number.isFinite(activeUntil) ? new Date(activeUntil + 3 * 24 * 60 * 60 * 1000).toISOString() : '')
  );
  return (
    ['active', 'past_due'].includes(profile.subscription_status) &&
    Number.isFinite(graceUntil) &&
    graceUntil > now
  );
}
