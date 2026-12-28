import type { NextRequest } from "next/server";
import { currentUser, getProfile, supabaseAdmin } from "@/lib/supabase/server";
import { rzp } from "@/lib/razorpay";

import { publicAction } from "@/lib/member";
export const dynamic = "force-dynamic";

/** Stops auto-renewal at the end of the current month; access continues until then. */
export async function POST(req: NextRequest) {
  const blocked = await publicAction(req, "mcancel", 10);
  if (blocked) return blocked;
  const user = await currentUser();
  if (!user) return Response.json({ error: "sign_in" }, { status: 401 });
  const p = await getProfile(user.id);
  // Bought in the Android app: only Google Play can stop those renewals.
  if (p?.subscription_status?.startsWith("play_")) return Response.json({ error: "managed_by_play" }, { status: 409 });
  if (p?.subscription_status?.startsWith("apple_")) return Response.json({ error: "managed_by_apple" }, { status: 409 });
  if (p?.subscription_status === "lifetime") return Response.json({ error: "lifetime" }, { status: 409 });
  if (!p?.razorpay_subscription_id) return Response.json({ error: "no_subscription" }, { status: 404 });
  try {
    await rzp(`/subscriptions/${p.razorpay_subscription_id}/cancel`, { cancel_at_cycle_end: 1 });
  } catch (e) {
    console.error("razorpay cancel failed", e);
    return Response.json({ error: "razorpay" }, { status: 502 });
  }
  await supabaseAdmin().from("profiles").update({ subscription_status: "cancelled" }).eq("id", user.id);
  return Response.json({ ok: true, memberUntil: p.member_until });
}
