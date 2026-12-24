import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { st } from "@/lib/i18n-sankalp";
import { fill, pt } from "@/lib/i18n-practice";
import { currentMember } from "@/lib/member";
import { supabaseAdmin } from "@/lib/supabase/server";
import { cityById } from "@/lib/panchang";
import { COMMON_TIPS } from "@/lib/vrats";
import { canMark, isTracked, progress, SANKALP_TABLES, todayFor, trackInfo, type Sankalp } from "@/lib/sankalp";
import { dayLabel } from "@/lib/date-label";
import Tracker, { type Cell } from "@/components/sankalp/Tracker";
import { MemberLocked } from "@/components/practice/MemberLocked";

export const metadata: Metadata = { title: "My sankalp", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SankalpPage(props: { params: Promise<{ lang: string; id: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = st(lang), p = pt(lang);
  const m = await currentMember();
  if (!m) return <div className="wrap"><header className="page-top"><h1>{s.mySankalps}</h1></header><MemberLocked lang={lang} /></div>;
  if (!/^[0-9a-f-]{36}$/.test(params.id)) notFound();
  // Website sankalps and the ones that came with the app (shared with the phone).
  let data: unknown = null;
  for (const table of SANKALP_TABLES) {
    ({ data } = await supabaseAdmin().from(table)
      .select("id, vrat, target, start_on, city, tradition, wish, marks, status, completed_at, cert_id").eq("id", params.id).eq("user_id", m.user.id).maybeSingle());
    if (data) break;
  }
  if (!data) notFound();
  const sk = data as Sankalp;
  if (!isTracked(sk.vrat)) notFound();
  const v = trackInfo(sk.vrat);
  const today = todayFor(sk.city);
  const pr = progress(sk, today);
  const cells: Cell[] = pr.slots.map((x) => {
    const [en, hi, bn, parana] = (x.extra ?? "").split("|");
    return { date: x.date, label: dayLabel(x.date, lang), sub: x.extra ? `${{ en, hi, bn }[lang]} · ${s.parana} ${parana}` : undefined, state: x.state };
  });
  const pct = Math.round((100 * pr.done) / Math.max(1, pr.target));
  return (
    <div className="wrap sankalp-page" style={{ paddingBottom: 56 }}>
      <p className="crumbs"><Link href={`/${lang}/practice#sankalps`}>{p.myPractice}</Link> / <Link href={`/${lang}/vrat/${v.slug}`}>{v.name[lang]}</Link></p>
      <header className="page-top">
        <span className="label">{v.deity[lang]} · {cityById(sk.city).name}</span>
        <h1>{v.name[lang]}</h1>
        {sk.wish && <p className="wish">“{sk.wish}”</p>}
      </header>

      <section className="sk-summary">
        <div className="sk-ring" style={{ ["--p" as string]: `${pct}%` }}><b>{pr.done}</b><span>/ {pr.target}</span></div>
        <div>
          <p className="big-line">{fill(s.progress, { d: pr.done, t: pr.target })}</p>
          {sk.status === "active" && pr.next && <p>{s.next}: <b>{dayLabel(pr.next.date, lang, true)}</b></p>}
          {sk.status === "completed" && <p className="big-line">{s.completedTitle}</p>}
          {pr.udyapan && <p>{fill(s.udyapanOn, { d: dayLabel(pr.udyapan, lang, true) })}</p>}
          {sk.status === "stopped" && <p className="muted">{s.stopped}</p>}
        </div>
      </section>

      <p className="mono muted hint">{s.markHint}</p>
      <Tracker lang={lang} id={sk.id} cells={cells} skipOk={v.skipOk} status={sk.status} certId={sk.cert_id}
        canUndo={cells.filter((c) => canMark(c.date, today)).map((c) => c.date)} />

      <section className="pro-tips">
        <h2>💡 {s.proTips}</h2>
        <ul>{[...v.tips[lang], ...COMMON_TIPS[lang]].map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="mono muted" style={{ fontSize: 12 }}>{s.remindNote}</p>
      </section>

      <details className="fold" open={sk.status === "completed"}>
        <summary>{s.udyapan}</summary>
        <ol className="steps">{v.udyapan[lang].map((x) => <li key={x}>{x}</li>)}</ol>
      </details>
      <details className="fold">
        <summary>{s.vidhi}</summary>
        <ol className="steps">{v.steps[lang].map((x) => <li key={x}>{x}</li>)}</ol>
        <p><span className="label">{s.food}</span><br />{v.food[lang]}</p>
        <p><span className="label">{s.mantra}</span><br /><span className="sanskrit" lang="sa">{v.mantra}</span></p>
      </details>
      <details className="fold">
        <summary>{s.katha}</summary>
        <div className="katha" lang={lang}>{v.katha[lang].map((para) => <p key={para}>{para}</p>)}</div>
      </details>
    </div>
  );
}
