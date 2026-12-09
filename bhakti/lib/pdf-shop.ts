import crypto from "node:crypto";
import { unstable_cache, revalidateTag } from "next/cache";
import { authEnabled, supabaseAdmin } from "./supabase/server";
import { rzp } from "./razorpay";
import { env } from "./llm";
import type { Lang } from "./i18n";

/** Languages a PDF can be uploaded in (the site itself is EN/HI/BN; PDFs go wider). */
export const PDF_LANGS = ["en", "hi", "hinglish", "bn", "or", "ta", "te"] as const;
export type PdfLang = (typeof PDF_LANGS)[number];
export const PDF_LANG_NAMES: Record<PdfLang, string> = {
  en: "English", hi: "हिंदी", hinglish: "Hinglish", bn: "বাংলা", or: "ଓଡ଼ିଆ", ta: "தமிழ்", te: "తెలుగు",
};
export const isPdfLang = (x: unknown): x is PdfLang => typeof x === "string" && (PDF_LANGS as readonly string[]).includes(x);

type L3 = Partial<Record<Lang, string>>;
export type PdfFile = { lang: PdfLang; storage_path: string; file_name: string; bytes: number | null; pages: number | null; version: number; uploaded_at: string };
export type PdfProduct = {
  slug: string; name: L3; description: L3; price: number; mrp: number | null; tags: string[];
  cover_path: string | null; active: boolean; member_included: boolean; sort: number;
  files: PdfFile[];
};

export const PDF_BUCKET = "pdfs";
export const COVER_BUCKET = "pdf-covers";
export const CATALOG_TAG = "pdf-catalog";

/** Online card/UPI payments for single PDFs need only the Razorpay key pair (no subscription plan). */
export const pdfCheckoutEnabled = () => authEnabled() && Boolean(env("RAZORPAY_KEY_ID") && env("RAZORPAY_KEY_SECRET"));

export const pickName = (x: L3, lang: Lang) => x[lang] || x.en || x.hi || x.bn || "";
export const coverUrl = (path: string | null) =>
  path ? `${env("NEXT_PUBLIC_SUPABASE_URL")}/storage/v1/object/public/${COVER_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}` : null;

/** Language shown first: the reader's site language, then English, then whatever exists. */
export function preferredFile(p: Pick<PdfProduct, "files">, lang: string): PdfFile | undefined {
  return p.files.find((f) => f.lang === lang) ?? p.files.find((f) => f.lang === "en") ?? p.files[0];
}

async function loadCatalog(includeHidden: boolean): Promise<PdfProduct[]> {
  if (!authEnabled()) return [];
  let q = supabaseAdmin()
    .from("pdf_products")
    .select("slug, name, description, price, mrp, tags, cover_path, active, member_included, sort, files:pdf_files(lang, storage_path, file_name, bytes, pages, version, uploaded_at)")
    .order("sort").order("created_at");
  if (!includeHidden) q = q.eq("active", true);
  const { data, error } = await q;
  if (error) {
    console.error("pdf catalog:", error.message);
    return [];
  }
  const order = (l: string) => PDF_LANGS.indexOf(l as PdfLang);
  return (data as unknown as PdfProduct[]).map((p) => ({ ...p, files: [...(p.files ?? [])].sort((a, b) => order(a.lang) - order(b.lang)) }));
}

/** Shop catalog (active books that have at least one file). Cached for a minute; admin changes clear it at once. */
export const shopCatalog = unstable_cache(async () => (await loadCatalog(false)).filter((p) => p.files.length > 0), ["pdf-shop-catalog"], {
  revalidate: 60,
  tags: [CATALOG_TAG],
});
export const adminCatalog = () => loadCatalog(true);
export const catalogChanged = () => revalidateTag(CATALOG_TAG);

/* ---------------- Orders ---------------- */

const newToken = () => crypto.randomBytes(24).toString("base64url");

export type NewOrder = { orderId: string; amount: number; keyId: string; name: string; file: string };

/** Start a purchase: price comes from the database, never from the browser. */
export async function createPdfOrder(opts: { slug: string; lang: PdfLang; email: string | null; userId: string | null; siteLang: Lang }): Promise<NewOrder> {
  const db = supabaseAdmin();
  const { data: p } = await db.from("pdf_products").select("slug, name, price, active, files:pdf_files(lang, file_name)").eq("slug", opts.slug).maybeSingle();
  const product = p as unknown as { slug: string; name: L3; price: number; active: boolean; files: { lang: string; file_name: string }[] } | null;
  const file = product?.files.find((f) => f.lang === opts.lang);
  if (!product || !product.active || !file) throw new Error("not_available");
  if (product.price <= 0) throw new Error("free_item");
  const amount = product.price * 100;
  const order = await rzp<{ id: string }>("/orders", {
    amount,
    currency: "INR",
    receipt: `pdf_${product.slug}_${opts.lang}`.slice(0, 40),
    notes: { kind: "pdf", slug: product.slug, lang: opts.lang, user_id: opts.userId ?? "", email: opts.email ?? "" },
  });
  const { error } = await db.from("pdf_orders").insert({
    product_slug: product.slug, lang: opts.lang, user_id: opts.userId, email: opts.email, amount, razorpay_order_id: order.id, status: "created",
  });
  if (error) throw new Error(`order_save_failed: ${error.message}`);
  return { orderId: order.id, amount, keyId: env("RAZORPAY_KEY_ID"), name: pickName(product.name, opts.siteLang), file: file.file_name };
}

/** Checkout signature for orders: HMAC(order_id + "|" + payment_id, key secret). */
export function verifyOrderSignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto.createHmac("sha256", env("RAZORPAY_KEY_SECRET")).update(`${orderId}|${paymentId}`).digest("hex");
  return signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

/**
 * Mark an order paid — only for a payment Razorpay reports as captured, for this order, for the full amount.
 * Safe to call twice (browser + webhook). Returns the download token.
 */
export async function markPdfOrderPaid(orderId: string, paymentId: string, amountPaid: number): Promise<string | null> {
  const db = supabaseAdmin();
  const { data: o } = await db.from("pdf_orders").select("id, amount, status, download_token, email, product_slug, lang").eq("razorpay_order_id", orderId).maybeSingle();
  if (!o) return null;
  if (o.status === "paid") return o.download_token;
  if (amountPaid < o.amount) {
    console.error("pdf order underpaid", orderId, amountPaid, o.amount);
    return null;
  }
  const token = newToken();
  const { data: done } = await db
    .from("pdf_orders")
    .update({ status: "paid", razorpay_payment_id: paymentId, download_token: token, paid_at: new Date().toISOString() })
    .eq("id", o.id).eq("status", "created")
    .select("download_token").maybeSingle();
  if (!done) {
    // Another call (webhook or browser) got there first.
    const { data: again } = await db.from("pdf_orders").select("download_token").eq("id", o.id).maybeSingle();
    return again?.download_token ?? null;
  }
  if (o.email) sendDownloadEmail(o.email, o.product_slug, o.lang, token).catch((e) => console.error("pdf email failed", e));
  return token;
}

/** Ask Razorpay directly whether this payment really paid this order. */
export async function confirmWithRazorpay(orderId: string, paymentId: string) {
  const pay = await rzp<{ id: string; status: string; order_id: string; amount: number }>(`/payments/${encodeURIComponent(paymentId)}`);
  if (pay.order_id !== orderId) return { ok: false as const, reason: "wrong_order" };
  if (pay.status !== "captured") return { ok: false as const, reason: pay.status };
  return { ok: true as const, amount: pay.amount };
}

/* ---------------- Downloads ---------------- */

export const MAX_DOWNLOADS = Math.max(1, Number(process.env.PDF_MAX_DOWNLOADS ?? 20) || 20);

async function signedFileUrl(slug: string, lang: string, minutes = 5) {
  const db = supabaseAdmin();
  const { data: f } = await db.from("pdf_files").select("storage_path, file_name").eq("product_slug", slug).eq("lang", lang).maybeSingle();
  if (!f) return null;
  const { data, error } = await db.storage.from(PDF_BUCKET).createSignedUrl(f.storage_path, minutes * 60, { download: f.file_name });
  if (error) console.error("pdf signed url:", error.message);
  return data?.signedUrl ?? null;
}

/** Buyer's download: a paid order's token → 5-minute signed link. Counted, with a generous cap against link sharing. */
export async function downloadForToken(token: string): Promise<{ url: string } | { error: "not_found" | "limit" | "missing" }> {
  const db = supabaseAdmin();
  const { data: o } = await db.from("pdf_orders").select("product_slug, lang, status, downloads").eq("download_token", token).maybeSingle();
  if (!o || o.status !== "paid") return { error: "not_found" };
  if (o.downloads >= MAX_DOWNLOADS) return { error: "limit" };
  const url = await signedFileUrl(o.product_slug, o.lang);
  if (!url) return { error: "missing" };
  await db.rpc("bump_pdf_download", { p_token: token });
  return { url };
}

/** Members (checked on the server by the caller): 2-minute link to any language of a members-included book. */
export async function memberDownloadUrl(slug: string, lang: string) {
  const { data: p } = await supabaseAdmin().from("pdf_products").select("active, member_included").eq("slug", slug).maybeSingle();
  if (!p?.active || !p.member_included) return null;
  return signedFileUrl(slug, lang, 2);
}

/** Orders a signed-in reader has paid for (matched by account, or by the email they bought with). */
export async function purchasesFor(userId: string, email: string | null) {
  const db = supabaseAdmin();
  const cols = "id, product_slug, lang, amount, paid_at, download_token, downloads";
  const [byUser, byEmail] = await Promise.all([
    db.from("pdf_orders").select(cols).eq("status", "paid").eq("user_id", userId).limit(100),
    email ? db.from("pdf_orders").select(cols).eq("status", "paid").eq("email", email.trim().toLowerCase()).limit(100) : Promise.resolve({ data: [] }),
  ]);
  const seen = new Set<string>();
  return [...(byUser.data ?? []), ...(byEmail.data ?? [])]
    .filter((o) => (seen.has(o.id) ? false : (seen.add(o.id), true)))
    .sort((a, b) => String(b.paid_at).localeCompare(String(a.paid_at)));
}

/* ---------------- Email (optional, via Brevo) ---------------- */

async function sendDownloadEmail(to: string, slug: string, lang: string, token: string) {
  const key = env("BREVO_API_KEY"), from = env("BREVO_SENDER_EMAIL"), site = env("NEXT_PUBLIC_SITE_URL");
  if (!key || !from || !site) return;
  const link = `${site.replace(/\/+$/, "")}/api/shop/download?t=${token}`;
  const { data: p } = await supabaseAdmin().from("pdf_products").select("name").eq("slug", slug).maybeSingle();
  const title = p ? pickName(p.name as L3, "en") : slug;
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: from, name: "Bhakti-Stuti" },
      to: [{ email: to }],
      subject: `Your PDF: ${title}`,
      htmlContent: `<p>Thank you for your purchase.</p><p><b>${title}</b> (${PDF_LANG_NAMES[lang as PdfLang] ?? lang})</p><p><a href="${link}">Download your PDF</a></p><p>Keep this email — the link works up to ${MAX_DOWNLOADS} times.</p><p>॥ Shri Hari Sharanam ॥<br>Bhakti-Stuti</p>`,
    }),
  });
  if (!res.ok) throw new Error(`brevo ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
