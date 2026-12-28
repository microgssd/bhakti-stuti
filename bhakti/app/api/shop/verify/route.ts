import { NextRequest } from "next/server";
import { confirmWithRazorpay, markPdfOrderPaid, pdfCheckoutEnabled, verifyOrderSignature } from "@/lib/pdf-shop";

import { publicAction } from "@/lib/member";
export const dynamic = "force-dynamic";

/**
 * Browser calls this after Razorpay Checkout. We check the signature, then ask Razorpay itself whether the
 * payment was captured for this order before unlocking the download. The order.paid webhook does the same.
 */
export async function POST(req: NextRequest) {
  const blocked = await publicAction(req, "pverify", 60);
  if (blocked) return blocked;
  if (!pdfCheckoutEnabled()) return Response.json({ error: "not_configured" }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const orderId = String(b.razorpay_order_id ?? ""), paymentId = String(b.razorpay_payment_id ?? ""), sig = String(b.razorpay_signature ?? "");
  if (!orderId || !paymentId || !verifyOrderSignature(orderId, paymentId, sig)) return Response.json({ error: "invalid_signature" }, { status: 400 });
  try {
    const c = await confirmWithRazorpay(orderId, paymentId);
    if (!c.ok) return Response.json({ ok: true, pending: true, reason: c.reason }, { status: 202 });
    const token = await markPdfOrderPaid(orderId, c.pay);
    if (!token) return Response.json({ error: "order_problem" }, { status: 409 });
    return Response.json({ ok: true, download: `/api/shop/download?t=${token}` });
  } catch (e) {
    console.error("pdf verify failed", e);
    return Response.json({ ok: true, pending: true }, { status: 202 });
  }
}
