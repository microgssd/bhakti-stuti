import { authEnabled, supabaseAdmin } from "./supabase/server";
import { rzp } from "./razorpay";
import { env } from "./llm";
import type { Lang } from "./i18n";

/** Seva = voluntary contribution. Amounts in rupees; stored in paise. */
export const SEVA_PRESETS = [51, 101, 251, 501, 1100] as const;
export const SEVA_MIN = 11;
export const SEVA_MAX = 500000;

export const sevaEnabled = () => authEnabled() && Boolean(env("RAZORPAY_KEY_ID") && env("RAZORPAY_KEY_SECRET"));

const clean = (x: unknown, max: number) => {
  const s = String(x ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim().slice(0, max);
  return s || null;
};
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;
const PHONE = /^\+?[0-9][0-9 -]{6,18}$/;

export type SevaInput = { amount: unknown; anonymous?: unknown; name?: unknown; email?: unknown; phone?: unknown; message?: unknown; lang: Lang; userId: string | null };

/** Check what the browser sent. Returns a field-level error code or the cleaned values. */
export function checkSeva(b: SevaInput) {
  const rupees = Number(b.amount);
  if (!Number.isInteger(rupees) || rupees < SEVA_MIN || rupees > SEVA_MAX) return { error: "amount" as const };
  const anonymous = b.anonymous === true;
  const email = clean(b.email, 254)?.toLowerCase() ?? null;
  const phone = clean(b.phone, 20);
  if (email && !EMAIL.test(email)) return { error: "email" as const };
  if (phone && !PHONE.test(phone)) return { error: "phone" as const };
  return {
    ok: {
      amount: rupees * 100, anonymous,
      // Anonymous: keep no name. Contact stays only if they chose to give it (for the receipt).
      name: anonymous ? null : clean(b.name, 80),
      email, phone, message: clean(b.message, 600), lang: b.lang, user_id: b.userId,
    },
  };
}

/** Create the Razorpay order and our row. The amount is decided here, on the server. */
export async function createSevaOrder(v: NonNullable<ReturnType<typeof checkSeva>["ok"]>) {
  const order = await rzp<{ id: string }>("/orders", {
    amount: v.amount,
    currency: "INR",
    receipt: `seva_${Date.now()}`,
    notes: { kind: "seva", lang: v.lang, anonymous: v.anonymous ? "yes" : "no" },
  });
  const { error } = await supabaseAdmin().from("seva_contributions").insert({ ...v, razorpay_order_id: order.id, status: "created" });
  if (error) throw new Error(`seva_save_failed: ${error.message}`);
  return { orderId: order.id, amount: v.amount, keyId: env("RAZORPAY_KEY_ID") };
}

type Pay = { id: string; amount: number; email?: string | null; contact?: string | null; method?: string | null; fee?: number | null; tax?: number | null };

/**
 * Mark a seva paid — only for a payment Razorpay reports as captured for this order and the full amount.
 * Safe to call twice (browser verify + order.paid webhook). Returns false if this order is not a seva order.
 */
export async function markSevaPaid(orderId: string, pay: Pay): Promise<boolean> {
  const db = supabaseAdmin();
  const { data: s } = await db.from("seva_contributions").select("id, amount, status, email, name, lang, anonymous").eq("razorpay_order_id", orderId).maybeSingle();
  if (!s) return false;
  if (s.status === "paid") return true;
  if (pay.amount < s.amount) { console.error("seva underpaid", orderId, pay.amount, s.amount); return true; }
  const { data: done } = await db.from("seva_contributions")
    .update({ status: "paid", razorpay_payment_id: pay.id, paid_at: new Date().toISOString(), pay_method: pay.method ?? null, fee: pay.fee ?? null, tax: pay.tax ?? null })
    .eq("id", s.id).eq("status", "created").select("id").maybeSingle();
  // Receipt only to an address the person typed in themselves.
  if (done && s.email) sendSevaReceipt(s.email, s.amount, s.lang as Lang, s.anonymous ? null : s.name, pay.id).catch((e) => console.error("seva email failed", e));
  return true;
}

const RECEIPT: Record<Lang, { subject: string; hi: (n: string | null) => string; body: string; note: string }> = {
  en: { subject: "Thank you for your seva 🙏", hi: (n) => `Namaste${n ? " " + n : ""},`, body: "Thank you for your seva. May Bhagwan bless you and your family.",
    note: "Seva is a voluntary contribution to Bhakti-Stuti. It is not a donation to a registered charity and is not eligible for tax exemption." },
  hi: { subject: "आपकी सेवा के लिए धन्यवाद 🙏", hi: (n) => `नमस्ते${n ? " " + n : ""},`, body: "आपकी सेवा के लिए हृदय से धन्यवाद। भगवान आप और आपके परिवार पर सदा कृपा बनाए रखें।",
    note: "सेवा भक्ति-स्तुति के लिए स्वैच्छिक योगदान है। यह किसी पंजीकृत संस्था को दिया गया दान नहीं है और इस पर कर-छूट नहीं मिलती।" },
  bn: { subject: "আপনার সেবার জন্য ধন্যবাদ 🙏", hi: (n) => `নমস্কার${n ? " " + n : ""},`, body: "আপনার সেবার জন্য আন্তরিক ধন্যবাদ। ভগবান আপনাকে ও আপনার পরিবারকে সর্বদা আশীর্বাদ করুন।",
    note: "সেবা ভক্তি-স্তুতির জন্য স্বেচ্ছায় দেওয়া অবদান। এটি কোনো নিবন্ধিত সংস্থাকে দেওয়া দান নয় এবং এতে কর-ছাড় পাওয়া যায় না।" },
};
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function sendSevaReceipt(to: string, paise: number, lang: Lang, name: string | null, paymentId: string) {
  const key = env("BREVO_API_KEY"), from = env("BREVO_SENDER_EMAIL");
  if (!key || !from) return;
  const r = RECEIPT[lang] ?? RECEIPT.en;
  const amount = `₹${(paise / 100).toLocaleString("en-IN")}`;
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: from, name: "Bhakti-Stuti" },
      to: [{ email: to }],
      subject: r.subject,
      htmlContent: `<div style="font-family:Georgia,serif;max-width:520px;margin:auto;color:#24140f"><p style="text-align:center;font-size:28px;color:#b8862f;margin:0">ॐ</p><p>${esc(r.hi(name))}</p><p>${r.body}</p><table style="border-collapse:collapse;margin:16px 0"><tr><td style="padding:4px 12px 4px 0;color:#6f5d52">Seva</td><td><b>${amount}</b></td></tr><tr><td style="padding:4px 12px 4px 0;color:#6f5d52">Payment ID</td><td>${esc(paymentId)}</td></tr><tr><td style="padding:4px 12px 4px 0;color:#6f5d52">Date</td><td>${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</td></tr></table><p style="font-size:12px;color:#6f5d52">${r.note}</p><p>॥ Shri Hari Sharanam ॥<br>Bhakti-Stuti</p></div>`,
    }),
  });
  if (!res.ok) throw new Error(`brevo ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
