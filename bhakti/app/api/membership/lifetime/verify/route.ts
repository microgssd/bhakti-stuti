import type { NextRequest } from "next/server";
import { currentUser, supabaseAdmin } from "@/lib/supabase/server";
import { confirmWithRazorpay, verifyOrderSignature } from "@/lib/pdf-shop";
import { publicAction } from "@/lib/member";
import { markLifetimePaid } from "@/lib/lifetime";

export const dynamic = "force-dynamic";

/**
 * Called by the browser right after Razorpay Checkout. The browser's word is never enough: the checkout signature
 * must match, the order must be this account's Lifetime order, and Razorpay's API must report the payment as
 * captured for it. Otherwise "pending": the order.paid webhook finishes the job.
 */
export async function POST(req: NextRequest) {
  const blocked = await publicAction(req, "mlifev", 30);
  if (blocked) return blocked;
  const user = await currentUser();
  if (!user) return Response.json({ error: "sign_in" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const orderId = String(b.razorpay_order_id ?? ""), paymentId = String(b.razorpay_payment_id ?? ""), sig = String(b.razorpay_signature ?? "");
  if (!orderId || !paymentId || !verifyOrderSignature(orderId, paymentId, sig)) return Response.json({ error: "invalid_signature" }, { status: 400 });
  const { data: o } = await supabaseAdmin().from("membership_purchases").select("user_id").eq("store", "web").eq("store_ref", orderId).maybeSingle();
  if (!o || o.user_id !== user.id) return Response.json({ error: "not_yours" }, { status: 403 });
  try {
    const c = await confirmWithRazorpay(orderId, paymentId);
    if (!c.ok) return Response.json({ ok: true, pending: true }, { status: 202 });
    await markLifetimePaid(orderId, c.pay);
  } catch (e) {
    console.error("lifetime verify", e);
    return Response.json({ ok: true, pending: true }, { status: 202 });
  }
  return Response.json({ ok: true, lifetime: true });
}
