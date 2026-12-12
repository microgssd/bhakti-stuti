import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { st } from "@/lib/i18n-sankalp";
import { CITIES } from "@/lib/panchang";
import { isVrat, VRATS, VRAT_SLUGS } from "@/lib/vrats";
import VratMemberBox from "@/components/sankalp/VratMemberBox";
import { vt } from "@/lib/i18n-vidhi";

// Static: built at deploy time and served from the CDN. The personal part (sankalp, pro tips) loads afterwards
// from /api/vrat-me inside VratMemberBox.
export function generateStaticParams() {
  return VRAT_SLUGS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { lang: string; slug: string } }): Metadata {
  if (!isVrat(params.slug)) return {};
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const v = VRATS[params.slug];
  return { title: `${v.name[lang]} — katha, vidhi, udyapan`, description: v.about[lang] };
}

/** Public: about, katha, vidhi, food, udyapan. Members: pro tips and the sankalp (loaded in the browser). */
export default function VratPage({ params }: { params: { lang: string; slug: string } }) {
  if (!isVrat(params.slug)) notFound();
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = st(lang), v = VRATS[params.slug];
  return (
    <div className="wrap vrat-page" style={{ paddingBottom: 56 }}>
      <p className="crumbs"><Link href={`/${lang}/vrat`}>{s.allVrats}</Link> / {v.name[lang]}</p>
      <header className="page-top">
        <span className="label">{v.deity[lang]} · {v.day[lang]}</span>
        <h1>{v.name[lang]}</h1>
        <p>{v.about[lang]}</p>
      </header>

      <VratMemberBox
        lang={lang}
        vrat={v.slug}
        counts={v.counts}
        cities={CITIES.map((c) => ({ id: c.id, name: c.name }))}
        showTradition={v.slug === "ekadashi"}
        labels={{ take: s.take, membersOnly: s.membersOnly, mySankalps: s.mySankalps, open: s.open, proTips: s.proTips, badge: vt(lang).membersOnly }}
      />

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
