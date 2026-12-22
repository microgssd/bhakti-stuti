import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { authEnabled } from "@/lib/supabase/server";
import { isLang, type Lang } from "@/lib/i18n";
import { currentMonth, ist, langName, listOrders, ORDERS_PER_PAGE, rupees, type StatusFilter } from "@/lib/admin-orders";

export const metadata: Metadata = { title: "Admin · Orders", robots: { index: false } };
export const dynamic = "force-dynamic";

const inr = (n: number | null) => (n == null ? "—" : `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`);

export default async function AdminOrdersPage({ params, searchParams }: { params: { lang: string }; searchParams: { q?: string; page?: string; status?: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!authEnabled() || !(await requireAdmin())) notFound();

  const q = (searchParams.q ?? "").slice(0, 80);
  const status: StatusFilter = searchParams.status === "all" ? "all" : "sales";
  const page = Math.max(1, Number(searchParams.page) || 1);
  const { rows, count } = await listOrders({ q, page, status });
  const pages = Math.max(1, Math.ceil(count / ORDERS_PER_PAGE));
  const from = count ? (page - 1) * ORDERS_PER_PAGE + 1 : 0, to = Math.min(count, page * ORDERS_PER_PAGE);
  const link = (p: number) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (status === "all") u.set("status", "all");
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return `/${lang}/admin/orders${s ? `?${s}` : ""}`;
  };

  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <header className="page-top">
        <span className="label">
          ADMIN · <Link href={`/${lang}/admin`}>Users</Link> · <Link href={`/${lang}/admin/pdfs`}>PDF books</Link> · Orders · <Link href={`/${lang}/admin/app`}>App</Link> · <Link href={`/${lang}/admin/audio`}>Audio</Link> · <Link href={`/${lang}/admin/stories`}>Stories</Link>
        </span>
        <h1>Orders</h1>
        <p>Every PDF sale with its Sale ID and Customer ID. Search by any of them, or by email, phone, name, book or Razorpay ID. Times are India time.</p>
      </header>

      <form className="admin-export" method="get" action="/api/admin/orders/export">
        <span className="label">Purchase history · Excel</span>
        <input type="month" name="month" defaultValue={currentMonth()} required aria-label="Month" />
        <button className="btn solid" type="submit">Download Excel</button>
        <a className="btn" href="/api/admin/orders/export?month=all">All time</a>
      </form>

      <form className="admin-search" method="get">
        <input name="q" defaultValue={q} placeholder="Sale ID, Customer ID, email, phone, book…" aria-label="Search orders" />
        <select name="status" defaultValue={status} aria-label="Which orders">
          <option value="sales">Sales (paid &amp; refunded)</option>
          <option value="all">All, incl. unpaid checkouts</option>
        </select>
        <button className="btn solid" type="submit">Search</button>
        {(q || status === "all") && <Link className="btn" href={`/${lang}/admin/orders`}>Clear</Link>}
      </form>

      <div className="table-wrap">
        <table className="admin-table orders-table">
          <thead>
            <tr><th>Sale ID</th><th>Date &amp; time</th><th>Customer</th><th>Product</th><th>Amount</th><th>Paid by</th><th>Status</th><th>DL</th></tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td className="mono"><b>{o.sale_id ?? "—"}</b>{o.razorpay_payment_id && <><br /><span className="muted">{o.razorpay_payment_id}</span></>}</td>
                <td>{ist(o.paid_at ?? o.created_at)}</td>
                <td>
                  <span className="mono">{o.customer_id ?? "—"}</span>
                  {o.buyer_name && <><br /><b>{o.buyer_name}</b></>}
                  {o.email && <><br /><span className="muted">{o.email}</span></>}
                  {o.phone && <><br /><span className="muted">{o.phone}</span></>}
                </td>
                <td>{o.product_name ?? o.product_slug}<br /><span className="muted">{langName(o.lang)}</span></td>
                <td>
                  <b>{inr(rupees(o.amount))}</b>
                  {o.fee != null && <><br /><span className="muted">fee {inr(rupees(o.fee))}</span></>}
                </td>
                <td>{o.pay_method ?? "—"}</td>
                <td><span className={`pill ${o.status}`}>{o.status}</span></td>
                <td className="mono">{o.downloads}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={8} className="muted" style={{ padding: 28, textAlign: "center" }}>{q ? `No orders match “${q}”.` : "No sales yet."}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pager">
        {page > 1 ? <Link className="btn" href={link(page - 1)}>← Previous</Link> : <span />}
        <span className="mono">{count ? `${from}–${to} of ${count.toLocaleString("en-IN")}` : "0"} · page {page} / {pages}</span>
        {page < pages ? <Link className="btn solid" href={link(page + 1)}>Next page →</Link> : <span />}
      </div>
      <p className="mono muted" style={{ fontSize: 12 }}>
        Customer ID is the same for every purchase by the same email. Buyers get a copy stamped with their email and Sale ID at each download; the stamped copies are not stored.
      </p>
    </div>
  );
}
