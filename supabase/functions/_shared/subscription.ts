export type SubscriptionProfile = {
  plan?: string | null;
  subscription_status?: string | null;
  subscription_period_end?: string | null;
  grace_period_end?: string | null;
  premium_access_override?: boolean | null;
};

export function hasPremiumAccess(
  profile: SubscriptionProfile | null | undefined,
  now = Date.now(),
): boolean {
  if (!profile || profile.plan !== "premium") return false;
  if (profile.premium_access_override === true) return true;

  const paidUntil = Date.parse(profile.subscription_period_end || "");
  if (
    profile.subscription_status === "active"
    && Number.isFinite(paidUntil)
    && paidUntil > now
  ) return true;

  const graceUntil = Date.parse(
    profile.grace_period_end ||
    (Number.isFinite(paidUntil) ? new Date(paidUntil + 3 * 24 * 60 * 60 * 1000).toISOString() : ""),
  );
  return ["active", "past_due"].includes(profile.subscription_status || "")
    && Number.isFinite(graceUntil)
    && graceUntil > now;
}
