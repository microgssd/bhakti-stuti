import { supabaseAdmin } from "./supabase/server";
import { PDF_LANG_NAMES, type PdfLang } from "./pdf-shop";

export type OrderRow = {
  id: string; sale_id: string | null; customer_id: string | null; buyer_name: string | null; email: string | null; phone: string | null;
  product_slug: string; product_name: string | null; lang: string; amount: number; currency: string; pay_method: string | null;
  fee: number | null; tax: number | null; status: string; downloads: number; paid_at: string | null; created_at: string;
  razorpay_payment_id: string | null; razorpay_order_id: string | null;
};

const COLS =
  "id, sale_id, customer_id, buyer_name, email, phone, product_slug, product_name, lang, amount, currency, pay_method, fee, tax, status, downloads, paid_at, created_at, razorpay_payment_id, razorpay_order_id";

export const ORDERS_PER_PAGE = 20;
export type StatusFilter = "sales" | "all";

/** Sales = paid or refunded (money actually moved). "all" also shows checkouts that were started but not paid. */
function base(status: StatusFilter) {
  const q = supabaseAdmin().from("pdf_orders").select(COLS, { count: "exact" });
  return status === "all" ? q : q.in("status", ["paid", "refunded"]);
}

/** Free-text search over Sale ID, Customer ID, name, email, phone, book and Razorpay IDs. */
export async function listOrders({ q = "", page = 1, status = "sales" as StatusFilter }) {
  let query = base(status).order("paid_at", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false });
  const term = q.trim().replace(/[%,()*\\]/g, "").slice(0, 80);
  if (term) {
    query = query.or(
      ["sale_id", "customer_id", "buyer_name", "email", "phone", "product_name", "product_slug", "razorpay_payment_id", "razorpay_order_id"]
        .map((c) => `${c}.ilike.%${term}%`).join(","),
    );
  }
  const from = (page - 1) * ORDERS_PER_PAGE;
  const { data, count, error } = await query.range(from, from + ORDERS_PER_PAGE - 1);
  if (error) console.error("admin orders:", error.message);
  return { rows: (data ?? []) as OrderRow[], count: count ?? 0 };
}

/** "2026-12" → that calendar month in India time, as UTC instants. */
export function monthBounds(month: string) {
  const m = /^(\d{4})-(\d{2})$/.exec(month);
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]);
  if (mo < 1 || mo > 12) return null;
  const start = new Date(Date.UTC(y, mo - 1, 1) - 5.5 * 3600_000);
  const end = new Date(Date.UTC(y, mo, 1) - 5.5 * 3600_000);
  return { start: start.toISOString(), end: end.toISOString(), label: new Date(Date.UTC(y, mo - 1, 15)).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" }) };
}

export function currentMonth() {
  const ist = new Date(Date.now() + 5.5 * 3600_000);
  return `${ist.getUTCFullYear()}-${String(ist.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Every sale in a month (or all time), oldest first, for the Excel file. */
export async function salesForExport(month: string | null) {
  const b = month ? monthBounds(month) : null;
  const out: OrderRow[] = [];
  for (let from = 0; ; from += 1000) {
    let q = base("sales").order("paid_at", { ascending: true });
    if (b) q = q.gte("paid_at", b.start).lt("paid_at", b.end);
    const { data, error } = await q.range(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as OrderRow[]));
    if (!data || data.length < 1000) break;
  }
  return { rows: out, label: b?.label ?? "All time" };
}

export const ist = (iso: string | null, part: "date" | "time" | "both" = "both") => {
  if (!iso) return "";
  const d = new Date(iso);
  const date = d.toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" });
  const time = d.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: true });
  return part === "date" ? date : part === "time" ? time : `${date}, ${time}`;
};

export const langName = (l: string) => PDF_LANG_NAMES[l as PdfLang] ?? l;
export const rupees = (paise: number | null) => (paise == null ? null : paise / 100);
