import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { st } from "@/lib/i18n-sankalp";
import { vrt } from "@/lib/i18n-vrat";
import { CITIES } from "@/lib/panchang";
import { ALL_VRAT_SLUGS, anyVrat, REGIONS } from "@/lib/vrats-all";
import { isTracked, trackInfo } from "@/lib/sankalp";
import VratMemberBox from "@/components/sankalp/VratMemberBox";
import VratDates from "@/components/vrat/VratDates";
import AppNudge from "@/components/AppNudge";
import { vt } from "@/lib/i18n-vidhi";

// Static: built at deploy time and served from the CDN. The personal part (sankalp, pro tips) and the dates for the
// reader's city load afterwards in the browser.
export function generateStaticParams() {
  return ALL_VRAT_SLUGS.map((slug) => ({ slug }));
}
export const dynamicParams = false;

export function generateMetadata({ params }: { params: { lang: string; slug: string } }): Metadata {
  const v = anyVrat(params.slug);
  if (!v) return {};
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  return { title: `${v.name[lang]} — katha, vidhi, udyapan`, description: v.about[lang] };
}

/** Public: about, dates, katha, vidhi, food, udyapan. Members (the seven sankalp vrats): pro tips and the sankalp. */
export default function VratPage({ params }: { params: { lang: string; slug: string } }) {
  const v = anyVrat(params.slug);
  if (!v) notFound();
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = st(lang), n = vrt(lang);
  const cities = CITIES.map((c) => ({ id: c.id, name: c.name }));
  return (
    <div className="wrap vrat-page" style={{ paddingBottom: 56 }}>
      <p className="crumbs"><Link href={`/${lang}/vrat`}>{s.allVrats}</Link> / {v.name[lang]}</p>
      <header className="page-top">
        <span className="label">{v.deity[lang]}{v.region !== "all" ? ` · ${REGIONS[v.region][lang]}` : ""}</span>
        <h1>{v.name[lang]}</h1>
        <p>{v.about[lang]}</p>
      </header>

      <VratDates lang={lang} vrat={v.slug} day={v.day[lang]} cities={cities}
        labels={{ nextInCity: n.nextInCity, today: n.today, none: n.none, note: n.note, city: n.city }} />

      {isTracked(v.slug) ? (
        <VratMemberBox
          lang={lang}
          vrat={v.slug}
          counts={trackInfo(v.slug).counts}
          cities={cities}
          showTradition={v.slug === "ekadashi"}
          labels={{ take: s.take, membersOnly: s.membersOnly, mySankalps: s.mySankalps, open: s.open, proTips: s.proTips, badge: vt(lang).membersOnly }}
        />
      ) : null}

      <AppNudge lang={lang} compact />

      <section>
        <h2>{s.katha}</h2>
        <div className="katha" lang={lang}>{v.katha[lang].map((para) => <p key={para}>{para}</p>)}</div>
      </section>
      <section>
        <h2>{v.sankalp ? s.vidhi : n.howTo}</h2>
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
