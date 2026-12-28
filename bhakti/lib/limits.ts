import { authEnabled, currentUser, getProfile, isAdminEmail, isMember, supabaseAdmin, type Profile } from "./supabase/server";

/** Members, by plan (the app's server uses the same numbers: PLAN_DAILY in supabase/functions/_shared/membership_rules.ts). */
export const MONTHLY_DAILY = 20;
export const YEARLY_DAILY = 30; // yearly and lifetime
export const memberDaily = (p: Pick<Profile, "subscription_status" | "member_plan"> | null) =>
  p?.subscription_status === "lifetime" || p?.member_plan === "yearly" ? YEARLY_DAILY : MONTHLY_DAILY;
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
 * Members: 20 or 30 by plan (memberDaily). Admins: 30. Signed in: FREE_DAILY. Guests: GUEST_DAILY. Non-members also share NETWORK_DAILY per IP.
 * `cost` lets heavier requests (a sadhana plan, a Vastu check) count as more than one question.
 */
export async function aiAllowance(ip: string, cost = 1): Promise<Allowance> {
  if (!authEnabled()) return { ok: true, member: false, limit: 0, used: 0, userId: null };
  const user = await currentUser();
  const profile = user ? await getProfile(user.id) : null;
  const admin = Boolean(user && isAdminEmail(user.email));
  const member = Boolean(user && (admin || isMember(profile)));
  const daily = admin ? YEARLY_DAILY : memberDaily(profile);
  try {
    if (member) {
      let used = 0;
      for (let i = 0; i < cost; i++) used = await bump(`u:${user!.id}`);
      return used > daily ? { ok: false, member, signedIn: true, limit: daily } : { ok: true, member, limit: daily, used, userId: user!.id };
    }
    const limit = user ? FREE_DAILY : GUEST_DAILY;
    const [used, network] = await Promise.all([bump(user ? `u:${user.id}` : `ip:${ip}`), bump(`net:${ip}`)]);
    if (used > limit || network > NETWORK_DAILY) return { ok: false, member, signedIn: Boolean(user), limit };
    return { ok: true, member, limit, used, userId: user?.id ?? null };
  } catch (e) {
    // Our own counter failed: members may continue; others are paused rather than left unlimited.
    console.error("ai usage count failed", String(e));
    return member ? { ok: true, member, limit: daily, used: 0, userId: user!.id } : { ok: false, member, signedIn: Boolean(user), limit: user ? FREE_DAILY : GUEST_DAILY };
  }
}

/**
 * All questions of all visitors in one day, so an attack from many networks cannot use up the AI service.
 * Visitors without a membership stop at FREE_TOTAL; the rest up to TOTAL stays for members.
 * Groq's free plan answers about 50-60 questions a day. On a paid plan raise both in Vercel.
 */
const count = (v: string | undefined, d: number) => (Number(v) > 0 ? Math.floor(Number(v)) : d);
export const TOTAL_DAILY = count(process.env.SHREE_AI_TOTAL_DAILY, 60);
export const FREE_TOTAL = Math.min(TOTAL_DAILY, count(process.env.SHREE_AI_FREE_TOTAL_DAILY, 40));

/** Takes `cost` questions from today's total, just before the AI is really called (saved answers are free). */
export async function aiBudget(member: boolean, cost = 1): Promise<boolean> {
  if (!authEnabled()) return true;
  const { data, error } = await supabaseAdmin().rpc("take_ai_total", { p_day: istDay(), p_cost: cost, p_max: member ? TOTAL_DAILY : FREE_TOTAL });
  if (error?.code === "PGRST202") return true; // supabase/attack-limits.sql has not run yet: only the limits above count
  if (error) {
    console.error("ai total count failed", error.message);
    return member; // as above: members may continue, others are paused
  }
  if (data !== true) console.warn(`shree ai: today's total reached (${member ? "members" : "visitors"})`);
  return data === true;
}

/** Remaining questions today without counting one (for showing "x of 30 left"). */
export async function aiLeft(userId: string, limit: number) {
  const { data } = await supabaseAdmin().from("ai_usage").select("n").eq("k", `u:${userId}`).eq("day", istDay()).maybeSingle();
  return Math.max(0, limit - Number(data?.n ?? 0));
}
