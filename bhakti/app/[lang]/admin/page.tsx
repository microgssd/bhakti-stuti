import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { authEnabled } from "@/lib/supabase/server";
import { adminStats, listUsers, place, requireAdmin } from "@/lib/admin";
import { isLang, type Lang } from "@/lib/i18n";
import { aiHealth } from "@/lib/ai-health";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";

export default async function AdminPage({ params, searchParams }: { params: { lang: string }; searchParams: { q?: string; p?: string; aitest?: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!authEnabled() || !(await requireAdmin())) notFound();
  const page = Math.max(1, Number(searchParams.p) || 1);
  const q = searchParams.q ?? "";
  const [s, { users, count }, ai] = await Promise.all([adminStats(), listUsers({ q, page }), aiHealth({ test: searchParams.aitest === "1" })]);
  const pages = Math.max(1, Math.ceil(count / 50));
  const link = (p: number) => `/${lang}/admin?${new URLSearchParams({ ...(q ? { q } : {}), p: String(p) })}`;
  const now = Date.now();
  return (
    <div className="wrap" style={{ paddingBottom: 48 }}>
      <header className="page-top">
        <span className="label">ADMIN · Users · <Link href={`/${lang}/admin/pdfs`}>PDF books</Link> · <Link href={`/${lang}/admin/orders`}>Orders</Link> · <Link href={`/${lang}/admin/app`}>App</Link> · <Link href={`/${lang}/admin/audio`}>Audio</Link> · <Link href={`/${lang}/admin/stories`}>Stories →</Link></span>
        <h1>Users</h1>
      </header>


      <section className={`ai-health ${ai.problem || (ai.test && !ai.test.ok) ? "bad" : ai.test ? "ok" : ""}`} aria-label="Shree AI status">
        <span className="label">Shree AI · live server check</span>
        <b>{ai.problem ? "✗ Not working" : !ai.test ? "Settings look fine — not tested yet" : ai.test.ok ? "✓ Working" : "✗ Not working"}</b>
        <dl>
          <dt>Provider</dt><dd>{ai.provider}</dd>
          <dt>Endpoint</dt><dd>{ai.endpoint}</dd>
          <dt>Model</dt><dd>{ai.model}{ai.fastModel !== ai.model ? ` · fast: ${ai.fastModel}` : ""}</dd>
          <dt>Key</dt><dd>{ai.key}</dd>
          {ai.test && <><dt>Test call</dt><dd>{ai.test.status ?? "no response"} · {ai.test.ms} ms — {ai.test.detail}</dd></>}
        </dl>
        {ai.problem && <p>Problem: {ai.problem}</p>}
        <p><a className="btn small" href={`/${lang}/admin?aitest=1`}>{ai.test ? "Run the test again" : "Run a live test call"}</a> <span className="mono muted" style={{ fontSize: 12 }}>makes one tiny AI request</span></p>
        {ai.warnings.map((w) => <p key={w}>⚠ {w}</p>)}
        <p className="mono muted" style={{ fontSize: 12 }}>After changing environment variables on Vercel, redeploy — running deployments keep the old values.</p>
      </section>

      <div className="stats">
        <div><span className="label">Total users</span><b>{s.total.toLocaleString("en-IN")}</b></div>
        <div><span className="label">Members (active)</span><b>{s.members.toLocaleString("en-IN")}</b></div>
        <div><span className="label">New · 7 days</span><b>{s.new7.toLocaleString("en-IN")}</b></div>
        <div><span className="label">Active · 24 h</span><b>{s.active24.toLocaleString("en-IN")}</b></div>
        <div><span className="label">Revenue · this month</span><b>₹{s.revenue.toLocaleString("en-IN")}</b></div>
      </div>

      {s.top.length > 0 && (
        <p className="mono" style={{ margin: "0 0 20px", lineHeight: 1.8 }}>
          <span className="label">Top countries&nbsp;&nbsp;</span>
          {s.top.map(([c, n]) => <span key={c} style={{ marginRight: 16 }}>{c} <b>{n}</b></span>)}
        </p>
      )}

      <form className="admin-search" method="get">
        <input name="q" defaultValue={q} placeholder="Search email, name, city or IP" aria-label="Search users" />
        <button className="btn solid" type="submit">Search</button>
        <a className="btn" href={`/api/admin/users${q ? `?q=${encodeURIComponent(q)}` : ""}`}>Export CSV</a>
      </form>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>User</th><th>Joined</th><th>Last seen</th><th>IP address</th><th>Location</th><th>Membership</th></tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const active = u.member_until && new Date(u.member_until).getTime() > now;
              return (
                <tr key={u.id}>
                  <td><b>{u.name ?? "—"}</b><br /><span className="muted">{u.email}</span></td>
                  <td>{when(u.created_at)}</td>
                  <td>{when(u.last_seen)}</td>
                  <td className="mono">{u.last_ip ?? "—"}</td>
                  <td>{place(u) || "—"}</td>
                  <td>
                    <span className={`pill ${active ? "on" : ""}`}>{active ? "Member" : "Free"}</span>
                    {u.subscription_status && <span className="muted"> · {u.subscription_status}</span>}
                    {u.member_until && u.subscription_status !== "lifetime" && <><br /><span className="muted">until {when(u.member_until)}</span></>}
                  </td>
                </tr>
              );
            })}
            {users.length === 0 && <tr><td colSpan={6}>No users{q ? ` matching “${q}”` : " yet"}.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="pager">
        {page > 1 ? <Link className="btn" href={link(page - 1)}>←</Link> : <span />}
        <span className="mono">{page} / {pages} · {count.toLocaleString("en-IN")} users</span>
        {page < pages ? <Link className="btn solid" href={link(page + 1)}>→</Link> : <span />}
      </div>
      <p className="mono muted" style={{ fontSize: 12 }}>Location is approximate (from the visitor&apos;s IP, provided by Vercel). Times are IST.</p>
    </div>
  );
}
