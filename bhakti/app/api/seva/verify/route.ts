import { NextRequest } from "next/server";
import { confirmWithRazorpay, verifyOrderSignature } from "@/lib/pdf-shop";
import { markSevaPaid, sevaEnabled } from "@/lib/seva";
import { publicAction } from "@/lib/member";

export const dynamic = "force-dynamic";

/**
 * After Razorpay Checkout: check the signature, then ask Razorpay itself whether the payment was captured
 * for this order. The browser's "success" alone never marks a seva paid. The order.paid webhook does the same.
 */
export async function POST(req: NextRequest) {
  const blocked = await publicAction(req, "sverify", 60);
  if (blocked) return blocked;
  if (!sevaEnabled()) return Response.json({ error: "not_configured" }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const orderId = String(b.razorpay_order_id ?? ""), paymentId = String(b.razorpay_payment_id ?? ""), sig = String(b.razorpay_signature ?? "");
  if (!orderId || !paymentId || !verifyOrderSignature(orderId, paymentId, sig)) return Response.json({ error: "invalid_signature" }, { status: 400 });
  try {
    const c = await confirmWithRazorpay(orderId, paymentId);
    if (!c.ok) return Response.json({ ok: true, pending: true }, { status: 202 });
    const mine = await markSevaPaid(orderId, c.pay);
    if (!mine) return Response.json({ error: "order_problem" }, { status: 409 });
    return Response.json({ ok: true });
  } catch (e) {
    console.error("seva verify failed", e);
    return Response.json({ ok: true, pending: true }, { status: 202 });
  }
}
