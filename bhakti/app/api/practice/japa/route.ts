import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { bad, istDay, ok, readJson, userWrite } from "@/lib/member";
import { isMantra } from "@/lib/practice";

export const dynamic = "force-dynamic";

/**
 * Japa counts (any signed-in account) arrive in batches (the counter saves every few seconds, not on every tap).
 * Only today or yesterday (India time) can be added to, so streaks cannot be back-filled.
 * The database caps each batch (5,000) and each day (1,00,000).
 */
export async function POST(req: NextRequest) {
  const g = await userWrite(req);
  if (!g.ok) return g.res;
  const b = await readJson<{ mantra?: unknown; day?: unknown; add?: unknown }>(req, 300);
  if (!b || !isMantra(b.mantra)) return bad();
  const add = Number(b.add);
  if (!Number.isInteger(add) || add < 1 || add > 5000) return bad();
  const day = b.day === istDay(-1) ? istDay(-1) : istDay();
  const { data, error } = await supabaseAdmin().rpc("add_japa", { p_user: g.user.id, p_day: day, p_mantra: b.mantra, p_add: add });
  if (error) {
    console.error("japa:", error.message);
    return bad("try_later", 503);
  }
  return ok({ ok: true, day, total: Number(data) });
}
