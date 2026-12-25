/**
 * One rule for who may open a book, the same as the app's server (supabase/functions/app-api: boughtSlugs/accessFor):
 *   - admin accounts: every book
 *   - bought: a paid order for the BOOK (any language — one payment unlocks every edition), made on the website
 *     (Razorpay) or in the app (Google Play / App Store), matched by account, or by email for orders placed before
 *     signing in (guest checkout, user_id empty)
 *   - member: members-included books while membership is active
 * Everything is decided here on the server from the session; the browser only ever gets stamped bytes.
 */
import { isAdminEmail, isMember, supabaseAdmin, type Profile } from "./supabase/server";
import { stampPdf } from "./pdf-stamp";
import { MAX_DOWNLOADS, PDF_BUCKET, customerIdFor, shopCatalog, type PdfProduct } from "./pdf-shop";

export type BookAccess = "admin" | "bought" | "member";
type PaidOrder = { id: string; product_slug: string; downloads: number; sale_id: string | null; email: string | null; paid_at: string | null; store: string | null };

/** Paid orders for this reader, matched exactly as the app does. */
async function paidOrders(userId: string, email: string | null): Promise<PaidOrder[]> {
  const db = supabaseAdmin();
  const cols = "id, product_slug, downloads, sale_id, email, paid_at, store";
  const [byId, byMail] = await Promise.all([
    db.from("pdf_orders").select(cols).eq("status", "paid").eq("user_id", userId).limit(200),
    email ? db.from("pdf_orders").select(cols).eq("status", "paid").is("user_id", null).ilike("email", email.trim()).limit(200) : Promise.resolve({ data: [] as PaidOrder[] }),
  ]);
  const seen = new Set<string>();
  return [...((byId.data ?? []) as PaidOrder[]), ...((byMail.data ?? []) as PaidOrder[])].filter((o) => (seen.has(o.id) ? false : (seen.add(o.id), true)));
}

export type LibraryBook = {
  book: PdfProduct;
  access: BookAccess;
  /** Downloads left on the website (reading is never counted). Infinity for members and admins. */
  downloadsLeft: number;
  boughtAt: string | null;
  boughtIn: "web" | "app" | null;
};

/** Every book this reader can open, newest purchase first, then members' books. */
export async function libraryFor(user: { id: string; email?: string | null }, profile: Profile | null): Promise<LibraryBook[]> {
  const email = user.email ?? null;
  const admin = isAdminEmail(email);
  const member = isMember(profile);
  const [books, orders] = await Promise.all([shopCatalog(), paidOrders(user.id, email)]);
  const out: LibraryBook[] = [];
  for (const book of books) {
    const mine = orders.filter((o) => o.product_slug === book.slug);
    if (mine.length) {
      const left = Math.max(0, ...mine.map((o) => MAX_DOWNLOADS - (o.downloads ?? 0)));
      const first = [...mine].sort((a, b) => String(a.paid_at).localeCompare(String(b.paid_at)))[0];
      out.push({ book, access: "bought", downloadsLeft: admin || (member && book.member_included) ? Infinity : left, boughtAt: first.paid_at, boughtIn: first.store === "google" || first.store === "apple" ? "app" : "web" });
    } else if (admin) out.push({ book, access: "admin", downloadsLeft: Infinity, boughtAt: null, boughtIn: null });
    else if (member && book.member_included) out.push({ book, access: "member", downloadsLeft: Infinity, boughtAt: null, boughtIn: null });
  }
  const rank = (b: LibraryBook) => (b.access === "bought" ? 0 : 1);
  return out.sort((a, b) => rank(a) - rank(b) || String(b.boughtAt).localeCompare(String(a.boughtAt)) || a.book.sort - b.book.sort);
}

const istDate = () => new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" });

export type BookFileResult =
  | { ok: true; bytes: Uint8Array; fileName: string; lang: string }
  | { ok: false; error: "locked" | "not_found" | "limit" | "missing" };

/**
 * The stamped PDF for one language edition, if this reader may open the book. `mode: "download"` counts against the
 * website's download allowance for bought books (members and admins are not counted); reading is never counted.
 * The language falls back to English, then the first edition — like the app.
 */
export async function bookFile(user: { id: string; email?: string | null }, profile: Profile | null, slug: string, lang: string, mode: "read" | "download"): Promise<BookFileResult> {
  const email = user.email ?? null;
  const lib = await libraryFor(user, profile);
  const entry = lib.find((b) => b.book.slug === slug);
  if (!entry) return { ok: false, error: (await shopCatalog()).some((b) => b.slug === slug) ? "locked" : "not_found" };
  const files = entry.book.files;
  const f = files.find((x) => x.lang === lang) ?? files.find((x) => x.lang === "en") ?? files[0];
  if (!f) return { ok: false, error: "missing" };

  let order: PaidOrder | undefined;
  if (entry.access === "bought") {
    const mine = (await paidOrders(user.id, email)).filter((o) => o.product_slug === slug).sort((a, b) => (a.downloads ?? 0) - (b.downloads ?? 0));
    order = mine[0];
    if (mode === "download" && entry.downloadsLeft !== Infinity && (!order || (order.downloads ?? 0) >= MAX_DOWNLOADS)) return { ok: false, error: "limit" };
  }

  const db = supabaseAdmin();
  const { data, error } = await db.storage.from(PDF_BUCKET).download(f.storage_path);
  if (error || !data) return { ok: false, error: "missing" };
  const cid = customerIdFor(email, user.id);
  const who = email ?? cid ?? "reader";
  const line =
    entry.access === "bought" ? `Licensed to ${who} · Sale ${order?.sale_id ?? "-"} · ${istDate()} · Bhakti-Stuti · personal use only, please do not share`
    : entry.access === "member" ? `Member copy for ${who} · ${cid} · ${istDate()} · Bhakti-Stuti · personal use only, please do not share`
    : `Admin copy · ${who} · ${istDate()} · Bhakti-Stuti`;
  const bytes = await stampPdf(new Uint8Array(await data.arrayBuffer()), line, order?.sale_id ?? cid ?? "");

  if (mode === "download" && entry.access === "bought" && order && entry.downloadsLeft !== Infinity) {
    await db.from("pdf_orders").update({ downloads: (order.downloads ?? 0) + 1 }).eq("id", order.id).eq("downloads", order.downloads ?? 0);
  }
  return { ok: true, bytes, fileName: f.file_name, lang: f.lang };
}
