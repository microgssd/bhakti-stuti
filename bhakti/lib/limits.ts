import { authEnabled, currentUser, getProfile, isMember, supabaseAdmin } from "./supabase/server";

export const MEMBER_DAILY = Number(process.env.SHREE_AI_MEMBER_DAILY || 50); // members
export const FREE_DAILY = Number(process.env.SHREE_AI_FREE_DAILY || 5); // signed-in, not a member
export const GUEST_DAILY = Number(process.env.SHREE_AI_GUEST_DAILY || 3); // not signed in
/** All non-member questions from one network per day — stops one person using many Google accounts. */
export const NETWORK_DAILY = Number(process.env.SHREE_AI_NETWORK_DAILY || 25);

export type Allowance =
  | { ok: true; member: boolean; limit: number; used: number; userId: string | null }
  | { ok: false; member: boolean; signedIn: boolean; limit: number };

const istDay = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
const bump = async (key: string) => {
  const { data, error } = await supabaseAdmin().rpc("bump_ai_usage", { p_key: key, p_day: istDay() });
  if (error) throw new Error(error.message);
  return Number(data);
};

/**
 * Counts one Shree AI request (India day) and says whether it may go ahead.
 * Members: MEMBER_DAILY. Signed in: FREE_DAILY. Guests: GUEST_DAILY. Non-members also share NETWORK_DAILY per IP.
 * `cost` lets heavier requests (a sadhana plan, a Vastu check) count as more than one question.
 */
export async function aiAllowance(ip: string, cost = 1): Promise<Allowance> {
  if (!authEnabled()) return { ok: true, member: false, limit: 0, used: 0, userId: null };
  const user = await currentUser();
  const member = Boolean(user && isMember(await getProfile(user.id)));
  try {
    if (member) {
      let used = 0;
      for (let i = 0; i < cost; i++) used = await bump(`u:${user!.id}`);
      return used > MEMBER_DAILY ? { ok: false, member, signedIn: true, limit: MEMBER_DAILY } : { ok: true, member, limit: MEMBER_DAILY, used, userId: user!.id };
    }
    const limit = user ? FREE_DAILY : GUEST_DAILY;
    const [used, network] = await Promise.all([bump(user ? `u:${user.id}` : `ip:${ip}`), bump(`net:${ip}`)]);
    if (used > limit || network > NETWORK_DAILY) return { ok: false, member, signedIn: Boolean(user), limit };
    return { ok: true, member, limit, used, userId: user?.id ?? null };
  } catch (e) {
    // Our own counter failed: members may continue; others are paused rather than left unlimited.
    console.error("ai usage count failed", String(e));
    return member ? { ok: true, member, limit: MEMBER_DAILY, used: 0, userId: user!.id } : { ok: false, member, signedIn: Boolean(user), limit: user ? FREE_DAILY : GUEST_DAILY };
  }
}

/** Remaining questions today without counting one (for showing "x of 50 left"). */
export async function aiLeft(userId: string, limit: number) {
  const { data } = await supabaseAdmin().from("ai_usage").select("n").eq("k", `u:${userId}`).eq("day", istDay()).maybeSingle();
  return Math.max(0, limit - Number(data?.n ?? 0));
}
