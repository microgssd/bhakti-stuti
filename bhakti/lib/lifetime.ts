import { createClient } from "@supabase/supabase-js";
import { supabaseAdmin } from "@/lib/supabase/server";
import { rzp } from "@/lib/razorpay";
import { LIFETIME_PAISE } from "@/lib/membership";

/**
 * Lifetime membership bought on the website (one Razorpay order). Granting goes through the database function
 * grant_lifetime — the same one the apps' purchases use — so Lifetime is identical everywhere.
 */

type Pay = { id: string; amount: number; status?: string; order_id?: string };

/** Razorpay order for ₹1,499, plus our own row. The amount is decided here, on the server. */
export async function createLifetimeOrder(userId: string, email: string | null) {
  const order = await rzp<{ id: string }>("/orders", {
    amount: LIFETIME_PAISE,
    currency: "INR",
    receipt: `life_${Date.now()}`,
    notes: { kind: "lifetime", user_id: userId, email: email ?? "" },
  });
  const { error } = await supabaseAdmin().from("membership_purchases").insert({
    user_id: userId, plan: "lifetime", store: "web", store_ref: order.id, amount: LIFETIME_PAISE, currency: "INR", status: "created",
  });
  if (error) throw new Error(`lifetime_save_failed: ${error.message}`);
  return { orderId: order.id, amount: LIFETIME_PAISE };
}

/**
 * Grant Lifetime for a payment Razorpay reports as captured, for this order, for the full amount.
 * Safe to call twice (browser verify + order.paid webhook). Returns false if this is not a Lifetime order.
 */
export async function markLifetimePaid(orderId: string, pay: Pay): Promise<boolean> {
  const db = supabaseAdmin();
  const { data: o } = await db.from("membership_purchases").select("id, user_id, amount, status").eq("store", "web").eq("store_ref", orderId).maybeSingle();
  if (!o) return false;
  if (o.status !== "created" || !o.user_id) return true;
  if (pay.amount < (o.amount ?? LIFETIME_PAISE)) {
    console.error("lifetime underpaid", orderId, pay.amount, o.amount);
    return true;
  }
  const { error } = await db.rpc("grant_lifetime", { p_user: o.user_id, p_store: "web", p_ref: orderId, p_payment: pay.id, p_amount: o.amount });
  if (error) throw new Error(`grant_lifetime: ${error.message}`);
  await db.from("payments").upsert(
    { user_id: o.user_id, razorpay_payment_id: pay.id, amount: pay.amount, status: "captured" },
    { onConflict: "razorpay_payment_id" },
  );
  await stopMonthlyAfterLifetime(o.user_id).catch((e) => console.error("stop monthly after lifetime", e));
  return true;
}

/** A refunded website Lifetime payment: membership ends unless something else still pays for it. */
export async function revokeWebLifetime(orderId: string) {
  await supabaseAdmin().rpc("revoke_lifetime", { p_store: "web", p_ref: orderId });
}

/** Stop the website's Razorpay monthly renewal (cancel at period end). */
export async function stopRazorpay(userId: string) {
  const db = supabaseAdmin();
  const { data: p } = await db.from("profiles").select("razorpay_subscription_id").eq("id", userId).maybeSingle();
  const id = p?.razorpay_subscription_id as string | null;
  if (!id) return;
  const sub = await rzp<{ status: string }>(`/subscriptions/${encodeURIComponent(id)}`).catch(() => null);
  if (!sub || ["cancelled", "completed", "expired"].includes(sub.status)) return;
  await rzp(`/subscriptions/${encodeURIComponent(id)}/cancel`, { cancel_at_cycle_end: 0 });
}

/**
 * After a Lifetime purchase on the website: stop the Razorpay renewal here, and ask Supabase to stop a Google
 * Play renewal (only it holds the Google key). App Store renewals cannot be stopped by anyone but the person.
 */
export async function stopMonthlyAfterLifetime(userId: string) {
  await stopRazorpay(userId).catch((e) => console.error("razorpay stop", e));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return;
  await fetch(`${url}/functions/v1/store-events/sync`, {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, apikey: key, "content-type": "application/json" },
    body: JSON.stringify({ user_id: userId, action: "stop_play" }),
  }).catch((e) => console.error("store-events sync", e));
}

/** Server-to-server callers (Supabase Edge Functions) prove they hold a Supabase secret key for this project. */
export async function isServiceCaller(authorization: string | null): Promise<boolean> {
  const m = (authorization ?? "").match(/^Bearer\s+(\S{20,4096})$/);
  if (!m) return false;
  const own = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  if (own && m[1] === own) return true;
  try {
    const c = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", m[1], { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await c.auth.admin.listUsers({ page: 1, perPage: 1 });
    return !error;
  } catch {
    return false;
  }
}

/** Whether an App Store monthly plan still renews for this account (only the person can cancel it). */
export async function appleRenewing(userId: string): Promise<boolean> {
  const { data } = await supabaseAdmin().from("store_subscriptions").select("purchase_token").eq("user_id", userId).eq("store", "apple")
    .eq("auto_renewing", true).gt("expires_at", new Date().toISOString()).limit(1);
  return (data?.length ?? 0) > 0;
}
