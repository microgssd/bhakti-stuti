import type { NextRequest } from "next/server";
import { currentUser, getProfile } from "@/lib/supabase/server";
import { razorpayKeyId } from "@/lib/razorpay";
import { publicAction } from "@/lib/member";
import { createLifetimeOrder } from "@/lib/lifetime";
import { isLifetime } from "@/lib/membership";
import { SHOW } from "@/lib/switches";
export const dynamic = "force-dynamic";

/** Start a Lifetime purchase (₹1,499, one time): a Razorpay order for the signed-in account. */
export async function POST(req: NextRequest) {
  if (!SHOW.membership) return Response.json({ error: "not_configured" }, { status: 503 }); // switched off in lib/switches.ts
  const blocked = await publicAction(req, "mlife", 10);
  if (blocked) return blocked;
  const user = await currentUser();
  if (!user) return Response.json({ error: "sign_in" }, { status: 401 });
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return Response.json({ error: "not_configured" }, { status: 503 });
  const profile = await getProfile(user.id);
  if (isLifetime(profile?.subscription_status)) return Response.json({ error: "already_lifetime" }, { status: 409 });
  try {
    const o = await createLifetimeOrder(user.id, user.email ?? null);
    const meta = user.user_metadata ?? {};
    return Response.json({ key: razorpayKeyId(), order_id: o.orderId, amount: o.amount, email: user.email, name: meta.full_name ?? meta.name ?? "" });
  } catch (e) {
    console.error("lifetime order", e);
    return Response.json({ error: "razorpay" }, { status: 502 });
  }
}
