import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { authEnabled, supabaseAdmin } from "@/lib/supabase/server";
import { adminCatalog, coverUrl, pdfCheckoutEnabled, PDF_LANG_NAMES, PDF_LANGS } from "@/lib/pdf-shop";
import { isLang, type Lang } from "@/lib/i18n";
import PdfAdmin from "@/components/admin/PdfAdmin";

export const metadata: Metadata = { title: "Admin · PDFs", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminPdfsPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!authEnabled() || !(await requireAdmin())) notFound();
  const db = supabaseAdmin();
  const [books, recent, totals] = await Promise.all([
    adminCatalog(),
    db.from("pdf_orders").select("id, product_slug, lang, email, amount, status, paid_at, created_at, downloads").order("created_at", { ascending: false }).limit(5),
    db.from("pdf_orders").select("amount, paid_at").eq("status", "paid"),
  ]);
  const paid = totals.data ?? [];
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
  const revenue = (rows: { amount: number }[]) => rows.reduce((s, r) => s + r.amount, 0) / 100;
  const thisMonth = paid.filter((r) => r.paid_at && new Date(r.paid_at).getTime() >= monthStart);
  const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <header className="page-top">
        <span className="label">ADMIN · <Link href={`/${lang}/admin`}>Users</Link> · PDF books · <Link href={`/${lang}/admin/orders`}>Orders</Link> · <Link href={`/${lang}/admin/app`}>App</Link> · <Link href={`/${lang}/admin/audio`}>Audio</Link> · <Link href={`/${lang}/admin/stories`}>Stories →</Link></span>
        <h1>PDF books</h1>
        <p>Add a book, set its price, upload a PDF for each language, hide or show it. Changes appear in the shop within seconds.</p>
      </header>

      {!pdfCheckoutEnabled() && (
        <p className="notice">Online checkout is off: add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel, then redeploy. You can still set up books and files now.</p>
      )}

      <div className="stats">
        <div><b>{inr(revenue(thisMonth))}</b><span>PDF sales this month · {thisMonth.length}</span></div>
        <div><b>{inr(revenue(paid))}</b><span>All time · {paid.length} orders</span></div>
        <div><b>{books.filter((b) => b.active).length}</b><span>Books in the shop</span></div>
      </div>

      <PdfAdmin
        books={books.map((b) => ({ ...b, cover: coverUrl(b.cover_path) }))}
        langs={PDF_LANGS.map((l) => ({ code: l, name: PDF_LANG_NAMES[l] }))}
        supabaseUrl={process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}
      />

      <h2 style={{ marginTop: 48 }}>Recent orders <Link className="btn small" href={`/${lang}/admin/orders`} style={{ marginLeft: 12, verticalAlign: "middle" }}>All orders · search · Excel →</Link></h2>
      <div className="table-wrap">
        <table className="admin-table">
          <thead><tr><th>Date</th><th>Book</th><th>Language</th><th>Email</th><th>Amount</th><th>Status</th><th>Downloads</th></tr></thead>
          <tbody>
            {(recent.data ?? []).map((o) => (
              <tr key={o.id}>
                <td>{new Date(o.paid_at ?? o.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</td>
                <td>{o.product_slug}</td>
                <td>{PDF_LANG_NAMES[o.lang as keyof typeof PDF_LANG_NAMES] ?? o.lang}</td>
                <td>{o.email}</td>
                <td>{inr(o.amount / 100)}</td>
                <td>{o.status === "paid" ? "✓ paid" : o.status === "created" ? "not paid" : o.status}</td>
                <td>{o.downloads}</td>
              </tr>
            ))}
            {!recent.data?.length && <tr><td colSpan={7} className="muted">No orders yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
