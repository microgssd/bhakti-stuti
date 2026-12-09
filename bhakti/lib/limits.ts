import { authEnabled, currentUser, getProfile, isMember, supabaseAdmin } from "./supabase/server";

export const FREE_DAILY = Number(process.env.SHREE_AI_FREE_DAILY || 5); // signed-in, not a member
export const GUEST_DAILY = Number(process.env.SHREE_AI_GUEST_DAILY || 3); // not signed in

type Allowance = { ok: true } | { ok: false; signedIn: boolean; limit: number };

/** Members: unlimited. Others: a few Shree AI questions per day (India time), counted in Supabase. */
export async function aiAllowance(ip: string): Promise<Allowance> {
  if (!authEnabled()) return { ok: true };
  const user = await currentUser();
  if (user && isMember(await getProfile(user.id))) return { ok: true };
  const limit = user ? FREE_DAILY : GUEST_DAILY;
  const day = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  const { data, error } = await supabaseAdmin().rpc("bump_ai_usage", { p_key: user ? `u:${user.id}` : `ip:${ip}`, p_day: day });
  if (error) { console.error("ai usage count failed", error.message); return { ok: true }; } // never block on our own error
  return Number(data) > limit ? { ok: false, signedIn: Boolean(user), limit } : { ok: true };
}
