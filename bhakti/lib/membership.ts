/** Membership rules in one place. */

/** Days a member keeps access after Razorpay halts the subscription (renewal kept failing). */
export const GRACE_DAYS = Math.max(0, Number(process.env.MEMBERSHIP_GRACE_DAYS ?? 3) || 0);

/**
 * New end of membership after a captured charge: the end of the billing period Razorpay reports
 * (+1 day so a renewal a few hours late does not cut access), never earlier than what is already paid for.
 */
export function membershipEndFrom(periodEnd: number | null | undefined, current: string | null | undefined): string {
  const fromRazorpay = periodEnd ? periodEnd * 1000 + 86400_000 : Date.now() + 31 * 86400_000;
  const existing = current ? new Date(current).getTime() : 0;
  return new Date(Math.max(fromRazorpay, existing)).toISOString();
}

/** End of access when a subscription is halted: the grace period, but never longer than already paid for. */
export function haltedEnd(current: string | null | undefined): string {
  const grace = Date.now() + GRACE_DAYS * 86400_000;
  const existing = current ? new Date(current).getTime() : 0;
  return new Date(Math.min(Math.max(existing, Date.now()), grace)).toISOString();
}
