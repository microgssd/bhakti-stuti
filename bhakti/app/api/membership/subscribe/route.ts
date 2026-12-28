import type { NextRequest } from "next/server";
import { authEnabled, currentUser, getProfile, isMember, supabaseAdmin } from "@/lib/supabase/server";
import { razorpayEnabled, razorpayKeyId, rzp } from "@/lib/razorpay";

import { publicAction } from "@/lib/member";
import { SHOW } from "@/lib/switches";
export const dynamic = "force-dynamic";

/** Creates a Razorpay subscription for the signed-in user; the browser then opens Razorpay Checkout. */
export async function POST(req: NextRequest) {
  if (!SHOW.membership) return Response.json({ error: "not_configured" }, { status: 503 }); // switched off in lib/switches.ts
  const blocked = await publicAction(req, "subscribe", 10);
  if (blocked) return blocked;
  if (!authEnabled() || !razorpayEnabled()) return Response.json({ error: "not_configured" }, { status: 503 });
  const user = await currentUser();
  if (!user) return Response.json({ error: "sign_in" }, { status: 401 });
  const profile = await getProfile(user.id);
  if (isMember(profile) && profile?.subscription_status === "active") return Response.json({ error: "already_member" }, { status: 409 });
  // Paid through Google Play / the App Store in the app (renewing or in grace): a second, website subscription would charge twice.
  const st = profile?.subscription_status ?? "";
  if (st === "lifetime") return Response.json({ error: "already_lifetime" }, { status: 409 });
  if (isMember(profile) && st.startsWith("play_") && st !== "play_canceled") return Response.json({ error: "play_member" }, { status: 409 });
  if (isMember(profile) && st.startsWith("apple_") && st !== "apple_canceled") return Response.json({ error: "apple_member" }, { status: 409 });
  try {
    const sub = await rzp<{ id: string; status: string }>("/subscriptions", {
      plan_id: process.env.RAZORPAY_PLAN_ID,
      total_count: 120, // up to 10 years of monthly renewals; the member can cancel anytime
      customer_notify: 1,
      notes: { user_id: user.id, email: user.email ?? "" },
    });
    await supabaseAdmin().from("profiles").update({ razorpay_subscription_id: sub.id, subscription_status: sub.status }).eq("id", user.id);
    const meta = user.user_metadata ?? {};
    return Response.json({ subscription_id: sub.id, key: razorpayKeyId(), email: user.email, name: meta.full_name ?? meta.name ?? "" });
  } catch (e) {
    console.error("razorpay subscribe failed", e);
    return Response.json({ error: "razorpay" }, { status: 502 });
  }
}
