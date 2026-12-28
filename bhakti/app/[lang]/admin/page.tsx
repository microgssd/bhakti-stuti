import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { authEnabled } from "@/lib/supabase/server";
import { adminStats, listUsers, place, requireAdmin } from "@/lib/admin";
import { activity, shlokaStart } from "@/lib/admin-activity";
import { isLang, type Lang } from "@/lib/i18n";
import { aiHealth } from "@/lib/ai-health";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const n = (x: number) => x.toLocaleString("en-IN");
const ist = (o: Intl.DateTimeFormatOptions, d: Date | string = new Date()) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...o });
const gb = (b: number) => (b / 1e9).toFixed(b < 1e8 ? 3 : 2);
/** Supabase's free plan allows 5 GB cached and 5 GB direct a month. Recordings are on Cloudflare and have no limit. */
const FREE_BYTES = 5e9;

export default async function AdminPage(
  props: { params: Promise<{ lang: string }>; searchParams: Promise<{ aitest?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const me = authEnabled() ? await requireAdmin() : null;
  if (!me) notFound();
  const [s, a, { users }, ai] = await Promise.all([adminStats(), activity(), listUsers({ size: 5 }), aiHealth({ test: searchParams.aitest === "1" })]);
  const hour = Number(ist({ hour: "numeric", hourCycle: "h23" }));
  const hi = hour < 4 || hour >= 20 ? "Shubh ratri" : hour < 12 ? "Shubh prabhat" : hour < 16 ? "Shubh dopahar" : "Shubh sandhya";
  const name = String(me.user_metadata?.full_name ?? me.user_metadata?.name ?? "").split(" ")[0];
  const pct = (x: number) => (a?.month.plays ? `${Math.round((x / a.month.plays) * 100)}%` : "–");
  const day = (d?: string) => (d ? ist({ day: "numeric", month: "short" }, `${d}T12:00:00+05:30`) : "");
  const chart = (title: string, key: "dl" | "ls", one: string) => {
    const max = Math.max(1, ...(a?.days ?? []).map((d) => d[key]));
    const sum = (a?.days ?? []).reduce((t, d) => t + d[key], 0);
    return (
      <section className="adm-card">
        <div className="adm-row"><h2>{title}</h2><span>Last 30 days: {n(sum)}</span></div>
        <div className="adm-bars" role="img" aria-label={`${title}, last 30 days: ${sum} in all, ${max} on the busiest day`}>
          {(a?.days ?? []).map((d) => <i key={d.day} className={d[key] ? "" : "z"} style={{ height: `${(d[key] / max) * 100}%` }} title={`${day(d.day)}: ${n(d[key])} ${one}`} />)}
        </div>
        <div className="adm-ends"><span>{day(a?.days[0]?.day)}</span><span>Today</span></div>
      </section>
    );
  };
  const meter = (label: string, bytes: number) => (
    <>
      <span className="adm-empty">{label}: about {gb(bytes)} of 5 GB</span>
      <div className="adm-meter"><i style={{ width: `${Math.min(100, (bytes / FREE_BYTES) * 100)}%` }} /></div>
    </>
  );
  return (
    <>
      <section className="adm-card adm-hero">
        <svg className="adm-mandala" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 30})`}><path d="M0 -60C26 -100 26 -140 0 -180C-26 -140 -26 -100 0 -60Z" /><path d="M0 -30C14 -48 14 -62 0 -78C-14 -62 -14 -48 0 -30Z" /><circle cy="-188" r="3" /></g>
          ))}
          <circle r="60" /><circle r="28" /><circle r="188" />
        </svg>
        <svg className="adm-flame" viewBox="0 0 58 54" width="76" height="71" aria-hidden="true">
          <g className="fl"><path d="M29 4C35 13 38 18 35 25C33 30 25 30 23 25C20 18 24 13 29 4Z" fill="#ff9a2e" /><path d="M29 13C32 18 33 21 31.5 25C30.5 27 27.5 27 26.5 25C25 21 26.5 18 29 13Z" fill="#fff0b8" /></g>
          <path d="M7 32C12 53 46 53 51 32C40 37 18 37 7 32Z" fill="#c6652e" /><ellipse cx="29" cy="32" rx="22" ry="4.5" fill="#8b3e1a" stroke="#f0b665" strokeWidth="1.5" />
        </svg>
        <div><h1>{hi}{name ? `, ${name}` : ""}</h1><p>{ist({ weekday: "long", day: "numeric", month: "long" })}. Your temple is open and the lamp is lit.</p></div>
      </section>

      {!a && <p className="notice" style={{ marginTop: 16 }}>The counters could not be read just now. Refresh in a minute.</p>}
      <div className="adm-grid adm-g4">
        <div className="adm-card adm-num lit"><span>App downloads</span><b>{n(a?.downloads.total ?? 0)}</b><small>{n(a?.downloads.today ?? 0)} today, {n(a?.downloads.week ?? 0)} in 7 days</small></div>
        <div className="adm-card adm-num lit"><span>Slokas listened</span><b>{n(a?.listens.total ?? 0)}</b><small>{n(a?.listens.today ?? 0)} today by {n(a?.listens.people ?? 0)} {a?.listens.people === 1 ? "person" : "people"}</small></div>
        <div className="adm-card adm-num"><span>Users</span><b>{n(s.total)}</b><small>{n(s.new7)} new in 7 days, {n(s.active24)} active today</small></div>
        <div className="adm-card adm-num"><span>Members</span><b>{n(s.members)}</b><small>₹{n(s.revenue)} this month</small></div>
      </div>
      <div className="adm-grid adm-g2">{chart("App downloads", "dl", "downloads")}{chart("Slokas listened", "ls", "plays")}</div>
      <div className="adm-grid adm-g3">
        <section className="adm-card">
          <div className="adm-row"><h2>Most loved slokas</h2><span>This month</span></div>
          {a?.top.length ? (
            <ol className="adm-top">
              {a.top.map((t) => (
                <li key={t.ref}><Link href={t.ref[0] === "c" ? `/${lang}/chanakya/${t.ref.slice(1).replace(".", "#v")}` : `/${lang}/gita/${t.ref.replace(".", "/")}`} title={t.ref[0] === "c" ? "Chanakya Niti" : "Bhagavad Gita"}>{t.ref[0] === "c" ? `Ch ${t.ref.slice(1)}` : t.ref}</Link><div><p>{shlokaStart(t.ref)}</p><i style={{ width: `${(t.n / a.top[0].n) * 100}%` }} /></div><b>{n(t.n)}</b></li>
              ))}
            </ol>
          ) : <p className="adm-empty">No plays yet this month. They appear here as people listen.</p>}
        </section>
        <section className="adm-card">
          <div className="adm-row"><h2>Supabase this month</h2><span>Estimate</span></div>
          {meter("App downloads", a?.downloads.monthBytes ?? 0)}
          <span className="adm-empty">Audio: on Cloudflare, no limit. {n(a?.month.plays ?? 0)} plays this month.</span>
          <div className="adm-split">
            <div><span>Members</span><b>{pct(a?.month.member ?? 0)}</b></div><div><span>Free</span><b>{pct((a?.month.plays ?? 0) - (a?.month.member ?? 0))}</b></div>
            <div><span>In the app</span><b>{pct(a?.month.app ?? 0)}</b></div><div><span>Website</span><b>{pct((a?.month.plays ?? 0) - (a?.month.app ?? 0))}</b></div>
          </div>
        </section>
      </div>
      <section className="adm-card" style={{ marginTop: 16 }}>
        <div className="adm-row"><h2>Newest users</h2><Link href={`/${lang}/admin/users`}>See all →</Link></div>
        <div style={{ overflowX: "auto" }}>
          <table className="admin-table" style={{ minWidth: 520 }}>
            <thead><tr><th>User</th><th>Joined</th><th>Place</th><th>Plan</th></tr></thead>
            <tbody>
              {users.map((u) => {
                const on = u.member_until && new Date(u.member_until) > new Date();
                return <tr key={u.id}><td><b>{u.name ?? "–"}</b><br /><span className="muted">{u.email}</span></td><td>{ist({ day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }, u.created_at)}</td><td>{place(u) || "–"}</td><td><span className={`pill ${on ? "on" : ""}`}>{on ? "Member" : "Free"}</span></td></tr>;
              })}
            </tbody>
          </table>
        </div>
      </section>
      <div style={{ height: 16 }} />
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

    </>
  );
}
