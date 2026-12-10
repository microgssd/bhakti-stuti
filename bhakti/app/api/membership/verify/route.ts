import { NextRequest } from "next/server";
import { currentUser, getProfile, supabaseAdmin } from "@/lib/supabase/server";
import { rzp, verifyCheckout } from "@/lib/razorpay";
import { membershipEndFrom } from "@/lib/membership";

import { publicAction } from "@/lib/member";
export const dynamic = "force-dynamic";

type RzpPayment = { id: string; status: string; amount: number; currency: string };
type RzpSub = { id: string; status: string; current_end?: number | null; notes?: { user_id?: string } };

/**
 * Called by the browser right after Razorpay Checkout. The browser's word is never enough:
 * 1. the checkout signature must match (proves the IDs came from Razorpay), then
 * 2. we ask Razorpay's API whether that payment was really captured and the subscription is active.
 * Only then is membership extended. Otherwise we answer "pending" and the webhook finishes the job.
 */
export async function POST(req: NextRequest) {
  const blocked = await publicAction(req, "mverify", 30);
  if (blocked) return blocked;
  const user = await currentUser();
  if (!user) return Response.json({ error: "sign_in" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const paymentId = String(b.razorpay_payment_id ?? ""), subId = String(b.razorpay_subscription_id ?? ""), sig = String(b.razorpay_signature ?? "");
  const profile = await getProfile(user.id);
  if (!profile || profile.razorpay_subscription_id !== subId || !verifyCheckout(paymentId, subId, sig)) {
    return Response.json({ error: "invalid_signature" }, { status: 400 });
  }

  let pay: RzpPayment, sub: RzpSub;
  try {
    [pay, sub] = await Promise.all([rzp<RzpPayment>(`/payments/${encodeURIComponent(paymentId)}`), rzp<RzpSub>(`/subscriptions/${encodeURIComponent(subId)}`)]);
  } catch (e) {
    console.error("membership verify: razorpay lookup failed", e);
    return Response.json({ ok: true, pending: true }, { status: 202 });
  }
  if (sub.notes?.user_id && sub.notes.user_id !== user.id) return Response.json({ error: "not_yours" }, { status: 403 });

  const db = supabaseAdmin();
  await db.from("payments").upsert(
    { user_id: user.id, razorpay_payment_id: pay.id, razorpay_subscription_id: subId, status: pay.status, amount: pay.amount },
    { onConflict: "razorpay_payment_id" },
  );
  await db.from("profiles").update({ subscription_status: sub.status }).eq("id", user.id);

  if (pay.status !== "captured" || sub.status !== "active") return Response.json({ ok: true, pending: true }, { status: 202 });

  const memberUntil = membershipEndFrom(sub.current_end, profile.member_until);
  await db.from("profiles").update({ member_until: memberUntil, subscription_status: "active" }).eq("id", user.id);
  await db.from("profiles").update({ member_since: new Date().toISOString() }).eq("id", user.id).is("member_since", null);
  return Response.json({ ok: true, memberUntil });
}
