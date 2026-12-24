import { NextRequest } from "next/server";
import { supabaseAdmin, authEnabled } from "@/lib/supabase/server";
import { verifyWebhook } from "@/lib/razorpay";
import { haltedEnd, membershipEndFrom } from "@/lib/membership";
import { markPdfOrderPaid } from "@/lib/pdf-shop";
import { markSevaPaid } from "@/lib/seva";
import { markLifetimePaid, revokeWebLifetime, stopRazorpay } from "@/lib/lifetime";

export const dynamic = "force-dynamic";

type Sub = { id: string; status: string; current_end?: number | null; notes?: { user_id?: string } };
type Pay = { id: string; amount: number; status: string; order_id?: string | null; email?: string | null; contact?: string | null; method?: string | null; fee?: number | null; tax?: number | null };
type Order = { id: string; status: string; amount_paid?: number };
type Refund = { id: string; payment_id: string; amount: number };
type Event = { event: string; payload: { subscription?: { entity: Sub }; payment?: { entity: Pay }; order?: { entity: Order }; refund?: { entity: Refund } } };

/**
 * Razorpay → Settings → Webhooks → URL https://YOUR-SITE/api/razorpay/webhook
 * Events: subscription.authenticated, subscription.activated, subscription.charged, subscription.pending,
 *         subscription.halted, subscription.cancelled, subscription.completed, subscription.paused,
 *         order.paid (single PDF purchases, seva and Lifetime membership), payment.refunded (Lifetime refunds)
 *
 * Membership rules (the only place access is extended is a captured charge):
 *   authenticated / activated / pending → record the status only
 *   charged + payment captured          → extend to the end of the billing period
 *   charged + payment not captured      → record it, no extension
 *   halted                              → access ends after MEMBERSHIP_GRACE_DAYS (default 3)
 *   cancelled / completed / paused      → keep access until the paid period ends
 */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers.get("x-razorpay-signature") ?? "")) return new Response("bad signature", { status: 400 });
  if (!authEnabled()) return new Response("ok");
  const ev = JSON.parse(raw) as Event;
  const db = supabaseAdmin();

  // Single PDF purchase.
  if (ev.event === "order.paid") {
    const order = ev.payload.order?.entity, pay = ev.payload.payment?.entity;
    if (order && pay?.status === "captured") {
      const info = { id: pay.id, amount: pay.amount, email: pay.email, contact: pay.contact, method: pay.method, fee: pay.fee, tax: pay.tax };
      // Lifetime and seva orders live in their own tables; anything else is a PDF order.
      if (await markLifetimePaid(order.id, info)) return new Response("ok");
      if (!(await markSevaPaid(order.id, info))) await markPdfOrderPaid(order.id, info);
    }
    return new Response("ok");
  }

  // A Lifetime payment refunded in full (from the Razorpay dashboard): Lifetime ends.
  if (ev.event === "payment.refunded") {
    const pay = ev.payload.payment?.entity;
    if (pay?.order_id && pay.status === "refunded") await revokeWebLifetime(pay.order_id);
    return new Response("ok");
  }

  const sub = ev.payload.subscription?.entity;
  if (!sub) return new Response("ok");

  let { data: profile } = await db.from("profiles").select("id, member_until, subscription_status").eq("razorpay_subscription_id", sub.id).maybeSingle();
  if (!profile && sub.notes?.user_id) {
    ({ data: profile } = await db.from("profiles").select("id, member_until, subscription_status").eq("id", sub.notes.user_id).maybeSingle());
  }
  if (!profile) return new Response("ok"); // not ours

  const pay = ev.payload.payment?.entity;
  // Lifetime members: an old monthly subscription changes nothing. If one still charged, stop it at once
  // (the charge itself is refunded by hand from the Razorpay dashboard; it is logged here).
  if (profile.subscription_status === "lifetime") {
    if (ev.event === "subscription.charged") {
      console.error("charge on a lifetime member's old subscription", sub.id, pay?.id);
      await stopRazorpay(profile.id).catch(() => {});
    }
    if (pay) {
      await db.from("payments").upsert(
        { user_id: profile.id, razorpay_payment_id: pay.id, razorpay_subscription_id: sub.id, amount: pay.amount, status: pay.status, raw: ev },
        { onConflict: "razorpay_payment_id" },
      );
    }
    return new Response("ok");
  }
  const update: Record<string, unknown> = { razorpay_subscription_id: sub.id, subscription_status: sub.status };
  switch (ev.event) {
    case "subscription.charged":
      if (pay?.status === "captured") {
        update.subscription_status = "active";
        update.member_until = membershipEndFrom(sub.current_end, profile.member_until);
        await db.from("profiles").update({ member_since: new Date().toISOString() }).eq("id", profile.id).is("member_since", null);
      }
      break;
    case "subscription.halted":
      update.member_until = haltedEnd(profile.member_until);
      break;
    // authenticated, activated, pending, cancelled, completed, paused: status only; paid access is kept.
  }
  // A member who now pays through Google Play or the App Store keeps that status (the app reads it to show where to manage
  // membership); events of an old website subscription only change it again when that subscription charges.
  const st = String(profile.subscription_status ?? "");
  if ((st.startsWith("play_") || st.startsWith("apple_")) && update.subscription_status !== "active") delete update.subscription_status;
  await db.from("profiles").update(update).eq("id", profile.id);

  if (pay) {
    await db.from("payments").upsert(
      { user_id: profile.id, razorpay_payment_id: pay.id, razorpay_subscription_id: sub.id, amount: pay.amount, status: pay.status, raw: ev },
      { onConflict: "razorpay_payment_id" },
    );
  }
  return new Response("ok");
}
