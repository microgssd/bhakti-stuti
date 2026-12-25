import type { Metadata } from "next";
import Link from "next/link";
import { isLang, type Lang } from "@/lib/i18n";
import { fill, pt } from "@/lib/i18n-practice";
import { currentMember, istDay } from "@/lib/member";
import { dashboard } from "@/lib/practice-data";
import { itemLink } from "@/lib/practice-items";
import { CITIES } from "@/lib/panchang";
import { MEMBER_DAILY, aiLeft } from "@/lib/limits";
import MemberBadge from "@/components/practice/MemberBadge";
import Paths from "@/components/practice/Paths";
import { FamilyDates, ReminderSettings } from "@/components/practice/Reminders";
import { SadhanaPlan, SavedChats } from "@/components/practice/ShreeTools";
import { MemberLocked } from "@/components/practice/MemberLocked";
import { st } from "@/lib/i18n-sankalp";
import { isTracked, progress, todayFor, trackInfo } from "@/lib/sankalp";
import { dayLabel } from "@/lib/date-label";

export const metadata: Metadata = { title: "My practice", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PracticePage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const p = pt(lang), sk = st(lang);
  const m = await currentMember();
  if (!m) {
    return (
      <div className="wrap" style={{ paddingBottom: 56 }}>
        <header className="page-top"><span className="label">★ {p.forMembers}</span><h1>{p.myPractice}</h1></header>
        <MemberLocked lang={lang} />
        <p><Link className="btn" href={`/${lang}/japa`}>{p.japa} →</Link></p>
      </div>
    );
  }
  const d = await dashboard(m.user.id);
  const [left] = await Promise.all([aiLeft(m.user.id, MEMBER_DAILY)]);
  const today = istDay();
  const gitaRead = new Set(d.marks.filter((x) => x.kind === 1 && /^gita:ch\d+$/.test(x.item)).map((x) => Number(x.item.slice(7))));
  const bookmarks = d.marks.filter((x) => x.kind === 2).slice(0, 40);
  const cities = CITIES.map((c) => ({ id: c.id, name: c.name }));
  const japaToday = Object.values(d.japa.today).reduce((s, n) => s + n, 0);
  const japaLife = Object.values(d.japa.lifetime).reduce((s, n) => s + n, 0);

  return (
    <div className="wrap practice" style={{ paddingBottom: 56 }}>
      <header className="page-top practice-head">
        <div>
          <span className="label">★ {p.forMembers}</span>
          <h1>{p.myPractice}</h1>
        </div>
        <MemberBadge lang={lang} since={m.profile.member_since ?? null} />
      </header>

      <section className="stats">
        <div><span className="label">{p.japa} · {p.today}</span><b>{japaToday.toLocaleString("en-IN")}</b></div>
        <div><span className="label">{p.streak}</span><b>{d.japa.streak} {p.days}</b></div>
        <div><span className="label">{p.lifetime}</span><b>{Math.floor(japaLife / 108).toLocaleString("en-IN")} {p.malas}</b></div>
        <div><span className="label">{p.shreeTools}</span><b>{left}/{MEMBER_DAILY}</b></div>
      </section>
      <p><Link className="btn solid" href={`/${lang}/japa`}>{p.japa} →</Link></p>

      <h2 id="sankalps">{sk.mySankalps}</h2>
      {d.sankalps.length > 0 && (
        <ul className="sk-cards">
          {d.sankalps.map((x) => {
            const pr = progress(x, todayFor(x.city));
            if (!isTracked(x.vrat)) return null;
            const v = trackInfo(x.vrat);
            return (
              <li key={x.id}>
                <Link href={`/${lang}/sankalp/${x.id}`}>
                  <b>{v.name[lang]}</b>
                  <span className="sk-bar"><span style={{ width: `${Math.round((100 * pr.done) / Math.max(1, pr.target))}%` }} /></span>
                  <span className="mono">{fill(sk.progress, { d: pr.done, t: pr.target })}{x.status === "active" && pr.next ? ` · ${sk.next}: ${dayLabel(pr.next.date, lang)}` : x.status === "completed" ? " · ✓" : ""}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <p><Link className="btn solid" href={`/${lang}/vrat`}>{sk.startNew} →</Link></p>

      <h2 id="paths">{p.paths}</h2>
      <Paths lang={lang} rows={d.paths} today={today} />

      <h2 id="reading">{p.reading}</h2>
      <p className="label">{p.gitaProgress} · {gitaRead.size}/18</p>
      <ol className="gita-grid">
        {Array.from({ length: 18 }, (_, i) => i + 1).map((n) => (
          <li key={n} className={gitaRead.has(n) ? "done" : ""}><Link href={`/${lang}/gita/${n}`}>{n}</Link></li>
        ))}
      </ol>
      <div className="two-col">
        <div>
          <h3>{p.bookmarks}</h3>
          {bookmarks.length ? (
            <ul className="link-list">{bookmarks.map((b) => { const l = itemLink(b.item, lang); return l && <li key={b.item}><Link href={l.href}>★ {l.label}</Link></li>; })}</ul>
          ) : <p className="muted">{p.noneYet}</p>}
        </div>
        <div>
          <h3>{p.notes}</h3>
          {d.notes.length ? (
            <ul className="link-list">{d.notes.map((n) => { const l = itemLink(n.item, lang); return l && <li key={n.item}><Link href={l.href}>{l.label}</Link><br /><span className="muted">{n.body.slice(0, 140)}{n.body.length > 140 ? "…" : ""}</span></li>; })}</ul>
          ) : <p className="muted">{p.noneYet}</p>}
        </div>
      </div>

      <h2 id="reminders">{p.reminders}</h2>
      <p>{p.remindersSub}</p>
      <ReminderSettings lang={lang} initial={d.prefs} email={m.user.email ?? null} cities={cities} />

      <h2 id="family">{p.family}</h2>
      <p>{p.familySub}</p>
      <FamilyDates lang={lang} initial={d.family} cities={cities} defaultCity={d.prefs?.city ?? "kolkata"} />

      <h2 id="shree">{p.shreeTools}</h2>
      <p className="mono">{fill(p.leftToday, { n: left, t: MEMBER_DAILY })} · {fill(p.memberLimit, { t: MEMBER_DAILY })}</p>
      <div className="two-col">
        <div>
          <h3>{p.savedChats}</h3>
          <p className="muted">{p.savedChatsSub}</p>
          <SavedChats lang={lang} initial={d.threads} />
        </div>
        <div>
          <h3>{p.vastu}</h3>
          <p className="muted">{p.vastuSub}</p>
          <Link className="btn" href={`/${lang}/practice/vastu`}>{p.checkVastu} →</Link>
        </div>
      </div>
      <h3>{p.sadhana}</h3>
      <p className="muted">{p.sadhanaSub}</p>
      <SadhanaPlan lang={lang} initial={d.plan} />

      <h2 id="content">{p.forMembers}</h2>
      <div className="two-col">
        <Link className="feature-card" href={`/${lang}/members`}><b>{p.pdfs}</b><span>{p.pdfsSub}</span></Link>
        <Link className="feature-card" href={`/${lang}/festivals`}><b>{p.festivals}</b><span>{p.festivalsSub}</span></Link>
      </div>
    </div>
  );
}
