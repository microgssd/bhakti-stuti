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

/** Lifetime membership: one payment, never renews. Price in paise (₹1,499 unless LIFETIME_PRICE_PAISE says otherwise). */
export const LIFETIME_PAISE = Math.max(100, Number(process.env.LIFETIME_PRICE_PAISE ?? 149900) || 149900);
/** profiles.member_until for Lifetime (same value as the grant_lifetime SQL function and the apps). */
export const LIFETIME_UNTIL = "2999-12-31T00:00:00.000Z";
export const isLifetime = (status: string | null | undefined) => status === "lifetime";
/** "₹1,499" */
export const rupees = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });

/** Where a membership is paid: "lifetime" | "google" (Play) | "apple" (App Store) | "website" (Razorpay) | null. */
export function membershipSource(status: string | null | undefined, razorpaySubscriptionId?: string | null): string | null {
  const st = status ?? "";
  if (st === "lifetime") return "lifetime";
  if (st.startsWith("play_")) return "google";
  if (st.startsWith("apple_")) return "apple";
  return razorpaySubscriptionId ? "website" : null;
}
