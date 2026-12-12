import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { st } from "@/lib/i18n-sankalp";
import { currentMember } from "@/lib/member";
import { supabaseAdmin } from "@/lib/supabase/server";
import { CITIES } from "@/lib/panchang";
import { COMMON_TIPS, isVrat, VRATS } from "@/lib/vrats";
import StartSankalp from "@/components/sankalp/StartSankalp";
import { MemberLocked } from "@/components/practice/MemberLocked";
import { vt } from "@/lib/i18n-vidhi";

export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { lang: string; slug: string } }): Metadata {
  if (!isVrat(params.slug)) return {};
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const v = VRATS[params.slug];
  return { title: `${v.name[lang]} — katha, vidhi, udyapan`, description: v.about[lang] };
}

/** Public: about, katha, vidhi, food, udyapan. Members: pro tips and the sankalp. */
export default async function VratPage({ params }: { params: { lang: string; slug: string } }) {
  if (!isVrat(params.slug)) notFound();
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = st(lang), v = VRATS[params.slug];
  const m = await currentMember();
  let city = "kolkata", tradition = "smarta", active: string | null = null;
  if (m) {
    const db = supabaseAdmin();
    const [{ data: pref }, { data: act }] = await Promise.all([
      db.from("reminder_prefs").select("city, tradition").eq("user_id", m.user.id).maybeSingle(),
      db.from("vrat_sankalps").select("id").eq("user_id", m.user.id).eq("vrat", v.slug).eq("status", "active").maybeSingle(),
    ]);
    city = pref?.city ?? city; tradition = pref?.tradition ?? tradition; active = act?.id ?? null;
  }
  return (
    <div className="wrap vrat-page" style={{ paddingBottom: 56 }}>
      <p className="crumbs"><Link href={`/${lang}/vrat`}>{s.allVrats}</Link> / {v.name[lang]}</p>
      <header className="page-top">
        <span className="label">{v.deity[lang]} · {v.day[lang]}</span>
        <h1>{v.name[lang]}</h1>
        <p>{v.about[lang]}</p>
      </header>

      <section className="sankalp-box" id="sankalp">
        {m && <span className="mo-badge">★ {vt(lang).membersOnly}</span>}
        {!m ? <><h2>{s.take}</h2><p>{s.membersOnly}</p><MemberLocked lang={lang} /></> : active ? (
          <Link className="btn solid big" href={`/${lang}/sankalp/${active}`}>{s.mySankalps} · {s.open} →</Link>
        ) : (
          <>
            <h2>{s.take}</h2>
            <StartSankalp lang={lang} vrat={v.slug} counts={v.counts} cities={CITIES.map((c) => ({ id: c.id, name: c.name }))} city={city} tradition={tradition} showTradition={v.slug === "ekadashi"} />
          </>
        )}
      </section>

      {m && (
        <section className="pro-tips">
          <span className="mo-badge inline">★ {vt(lang).membersOnly}</span>
          <h2>💡 {s.proTips}</h2>
          <ul>{[...v.tips[lang], ...COMMON_TIPS[lang]].map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      )}

      <section>
        <h2>{s.katha}</h2>
        <div className="katha" lang={lang}>{v.katha[lang].map((para) => <p key={para}>{para}</p>)}</div>
      </section>
      <section>
        <h2>{s.vidhi}</h2>
        <ol className="steps">{v.steps[lang].map((x) => <li key={x}>{x}</li>)}</ol>
        <p><span className="label">{s.mantra}</span><br /><span className="sanskrit" lang="sa">{v.mantra}</span></p>
      </section>
      <section>
        <h2>{s.food}</h2>
        <p>{v.food[lang]}</p>
      </section>
      <section>
        <h2>{s.udyapan}</h2>
        <ol className="steps">{v.udyapan[lang].map((x) => <li key={x}>{x}</li>)}</ol>
      </section>
    </div>
  );
}
