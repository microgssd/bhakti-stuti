import crypto from "node:crypto";
import { unstable_cache, revalidateTag } from "next/cache";
import { authEnabled, supabaseAdmin } from "./supabase/server";
import { rzp } from "./razorpay";
import { env } from "./llm";
import { stampPdf } from "./pdf-stamp";
import type { Lang } from "./i18n";

/** Languages a PDF can be uploaded in (the site itself is EN/HI/BN; PDFs go wider). */
export const PDF_LANGS = ["en", "hi", "hinglish", "bn", "or", "ta", "te", "mr", "gu", "kn", "ml", "pa", "as", "ne", "sa"] as const;
export type PdfLang = (typeof PDF_LANGS)[number];
export const PDF_LANG_NAMES: Record<PdfLang, string> = {
  en: "English", hi: "हिंदी", hinglish: "Hinglish", bn: "বাংলা", or: "ଓଡ଼ିଆ", ta: "தமிழ்", te: "తెలుగు",
  mr: "मराठी", gu: "ગુજરાતી", kn: "ಕನ್ನಡ", ml: "മലയാളം", pa: "ਪੰਜਾਬੀ", as: "অসমীয়া", ne: "नेपाली", sa: "संस्कृतम्",
};
export const isPdfLang = (x: unknown): x is PdfLang => typeof x === "string" && (PDF_LANGS as readonly string[]).includes(x);

type L3 = Partial<Record<Lang, string>>;
export type PdfFile = { lang: PdfLang; label?: string | null; storage_path: string; file_name: string; bytes: number | null; pages: number | null; version: number; uploaded_at: string };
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
    .select("slug, name, description, price, mrp, tags, cover_path, active, member_included, sort, files:pdf_files(lang, label, storage_path, file_name, bytes, pages, version, uploaded_at)")
    .order("sort").order("created_at");
  if (!includeHidden) q = q.eq("active", true);
  let { data, error } = (await q) as { data: unknown[] | null; error: { message: string } | null };
  if (error && /label/.test(error.message)) {
    // The "label" column arrives with supabase/vidhi-pdf-variants.sql; until then read without it.
    let q2 = supabaseAdmin().from("pdf_products")
      .select("slug, name, description, price, mrp, tags, cover_path, active, member_included, sort, files:pdf_files(lang, storage_path, file_name, bytes, pages, version, uploaded_at)")
      .order("sort").order("created_at");
    if (!includeHidden) q2 = q2.eq("active", true);
    ({ data, error } = (await q2) as { data: unknown[] | null; error: { message: string } | null });
  }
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

/** Same buyer → same Customer ID (matches the SQL backfill: md5 of the email, else of the account id). */
export const customerIdFor = (email: string | null, userId: string | null) => {
  const key = email?.trim().toLowerCase() || userId;
  return key ? "C-" + crypto.createHash("md5").update(key).digest("hex").slice(0, 8).toUpperCase() : null;
};

/** Sale ID: BS-<IST date>-<6 characters>, e.g. BS-261210-7K3Q9F. No 0/O/1/I so it can be read out on the phone. */
const SAFE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function newSaleId(at = new Date()) {
  const ist = new Date(at.getTime() + 5.5 * 3600_000);
  const d = `${String(ist.getUTCFullYear()).slice(2)}${String(ist.getUTCMonth() + 1).padStart(2, "0")}${String(ist.getUTCDate()).padStart(2, "0")}`;
  const r = [...crypto.randomBytes(6)].map((b) => SAFE[b % SAFE.length]).join("");
  return `BS-${d}-${r}`;
}

/** What Razorpay tells us about a captured payment. */
export type PayInfo = { id: string; amount: number; email?: string | null; contact?: string | null; method?: string | null; fee?: number | null; tax?: number | null };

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
 * Records the sale (Sale ID, Customer ID, buyer details, fee). Safe to call twice (browser + webhook). Returns the download token.
 */
export async function markPdfOrderPaid(orderId: string, pay: PayInfo): Promise<string | null> {
  const db = supabaseAdmin();
  const { data: o } = await db.from("pdf_orders").select("id, amount, status, download_token, email, user_id, product_slug, lang").eq("razorpay_order_id", orderId).maybeSingle();
  if (!o) return null;
  if (o.status === "paid") return o.download_token;
  if (pay.amount < o.amount) {
    console.error("pdf order underpaid", orderId, pay.amount, o.amount);
    return null;
  }
  const [{ data: prod }, { data: prof }] = await Promise.all([
    db.from("pdf_products").select("name").eq("slug", o.product_slug).maybeSingle(),
    o.user_id ? db.from("profiles").select("name, email").eq("id", o.user_id).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const email = (o.email || pay.email || prof?.email || "").trim().toLowerCase() || null;
  const token = newToken();
  const record = {
    status: "paid", razorpay_payment_id: pay.id, download_token: token, paid_at: new Date().toISOString(),
    email, phone: pay.contact || null, buyer_name: prof?.name || null, pay_method: pay.method || null,
    fee: pay.fee ?? null, tax: pay.tax ?? null, customer_id: customerIdFor(email, o.user_id),
    product_name: prod ? pickName(prod.name as L3, "en") : o.product_slug,
  };
  let done: { download_token: string } | null = null;
  for (let attempt = 0; attempt < 3 && !done; attempt++) {
    const { data, error } = await db.from("pdf_orders").update({ ...record, sale_id: newSaleId() })
      .eq("id", o.id).eq("status", "created").select("download_token").maybeSingle();
    if (error && /sale_id/.test(error.message)) continue;            // astronomically rare Sale ID clash: try another
    if (error) console.error("pdf order update:", error.message);
    done = data;
    break;
  }
  if (!done) {
    // Another call (webhook or browser) got there first.
    const { data: again } = await db.from("pdf_orders").select("download_token").eq("id", o.id).maybeSingle();
    return again?.download_token ?? null;
  }
  if (email) sendDownloadEmail(email, o.product_slug, o.lang, token).catch((e) => console.error("pdf email failed", e));
  return token;
}

/** Ask Razorpay directly whether this payment really paid this order. */
export async function confirmWithRazorpay(orderId: string, paymentId: string) {
  const pay = await rzp<PayInfo & { status: string; order_id: string }>(`/payments/${encodeURIComponent(paymentId)}`);
  if (pay.order_id !== orderId) return { ok: false as const, reason: "wrong_order" };
  if (pay.status !== "captured") return { ok: false as const, reason: pay.status };
  return { ok: true as const, pay };
}

/* ---------------- Downloads ---------------- */

export const MAX_DOWNLOADS = Math.max(1, Number(process.env.PDF_MAX_DOWNLOADS ?? 20) || 20);

async function masterFile(slug: string, lang: string) {
  const db = supabaseAdmin();
  const { data: f } = await db.from("pdf_files").select("storage_path, file_name").eq("product_slug", slug).eq("lang", lang).maybeSingle();
  if (!f) return null;
  const { data, error } = await db.storage.from(PDF_BUCKET).download(f.storage_path);
  if (error || !data) { console.error("pdf master download:", error?.message); return null; }
  return { bytes: new Uint8Array(await data.arrayBuffer()), fileName: f.file_name as string };
}

const istDate = (iso: string | null) =>
  new Date(iso ?? Date.now()).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" });

export type Download = { bytes: Uint8Array; fileName: string };

/** Buyer's download: a paid order's token → their own stamped copy, made now and sent straight to them. */
export async function downloadForToken(token: string): Promise<Download | { error: "not_found" | "limit" | "missing" }> {
  const db = supabaseAdmin();
  const { data: o } = await db.from("pdf_orders").select("product_slug, lang, status, downloads, email, phone, sale_id, customer_id, paid_at").eq("download_token", token).maybeSingle();
  if (!o || o.status !== "paid") return { error: "not_found" };
  if (o.downloads >= MAX_DOWNLOADS) return { error: "limit" };
  const m = await masterFile(o.product_slug, o.lang);
  if (!m) return { error: "missing" };
  const who = o.email || o.phone || o.customer_id || "buyer";
  const line = `Licensed to ${who} · Sale ${o.sale_id ?? "-"} · ${istDate(o.paid_at)} · Bhakti-Stuti · personal use only, please do not share`;
  const bytes = await stampPdf(m.bytes, line, o.sale_id ?? "");
  await db.rpc("bump_pdf_download", { p_token: token });
  return { bytes, fileName: m.fileName };
}

/** Members (checked on the server by the caller): a members-included book, stamped with the member's details. */
export async function memberDownload(slug: string, lang: string, member: { id: string; email: string | null }): Promise<Download | null> {
  const { data: p } = await supabaseAdmin().from("pdf_products").select("active, member_included").eq("slug", slug).maybeSingle();
  if (!p?.active || !p.member_included) return null;
  const m = await masterFile(slug, lang);
  if (!m) return null;
  const cid = customerIdFor(member.email, member.id);
  const line = `Member copy for ${member.email ?? cid} · ${cid} · ${istDate(null)} · Bhakti-Stuti · personal use only, please do not share`;
  return { bytes: await stampPdf(m.bytes, line, cid ?? ""), fileName: m.fileName };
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
