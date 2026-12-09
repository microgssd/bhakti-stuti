import crypto from "node:crypto";

const KEY_ID = process.env.RAZORPAY_KEY_ID ?? "";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET ?? "";

export const razorpayEnabled = () => Boolean(KEY_ID && KEY_SECRET && process.env.RAZORPAY_PLAN_ID);
export const razorpayKeyId = () => KEY_ID;

/** Call the Razorpay REST API (https://razorpay.com/docs/api/). */
export async function rzp<T = Record<string, unknown>>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { authorization: "Basic " + Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64"), "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`razorpay ${res.status}: ${JSON.stringify(json).slice(0, 300)}`);
  return json as T;
}

const hmac = (secret: string, data: string) => crypto.createHmac("sha256", secret).update(data).digest("hex");
const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

/** Checkout success: signature = HMAC(payment_id + "|" + subscription_id, key secret). */
export function verifyCheckout(paymentId: string, subscriptionId: string, signature: string, secret = KEY_SECRET) {
  return Boolean(signature) && same(hmac(secret, `${paymentId}|${subscriptionId}`), signature);
}

/** Webhook: signature = HMAC(raw body, webhook secret). */
export function verifyWebhook(rawBody: string, signature: string, secret = process.env.RAZORPAY_WEBHOOK_SECRET ?? "") {
  return Boolean(secret && signature) && same(hmac(secret, rawBody), signature);
}
