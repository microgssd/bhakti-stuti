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
import StotraCard from "@/components/vrat/StotraCard";
import { stotrasFor } from "@/lib/stotras";
import { pathForVrat, pathHref } from "@/lib/path-texts";
import { pt } from "@/lib/i18n-path";
import { vt } from "@/lib/i18n-vidhi";
import { pageMeta } from "@/lib/site";

// Static: built at deploy time and served from the CDN. The personal part (sankalp, pro tips) and the dates for the
// reader's city load afterwards in the browser.
export function generateStaticParams() {
  return ALL_VRAT_SLUGS.map((slug) => ({ slug }));
}
export const dynamicParams = false;

export async function generateMetadata(props: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const v = anyVrat(params.slug);
  if (!v) return {};
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  return pageMeta(lang, `/vrat/${params.slug}`, { title: lang === "en" ? `${v.name.en} — vrat katha, vidhi, udyapan and dates` : lang === "hi" ? `${v.name.hi} — व्रत कथा, विधि, उद्यापन और तिथि` : `${v.name.bn} — ব্রতকথা, বিধি, উদ্যাপন ও তারিখ`, description: v.about[lang], type: "article" });
}

/** Public: about, dates, katha, vidhi, food, udyapan. Members (the seven sankalp vrats): pro tips and the sankalp. */
export default async function VratPage(props: { params: Promise<{ lang: string; slug: string }> }) {
  const params = await props.params;
  const v = anyVrat(params.slug);
  if (!v) notFound();
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = st(lang), n = vrt(lang);
  const cities = CITIES.map((c) => ({ id: c.id, name: c.name }));
  const stotras = stotrasFor(v.slug);
  const paths = pathForVrat(v.slug).filter((t) => t.kind !== "stotra" || !stotras.some((x) => x.id === t.id));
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
      {paths.length > 0 && (
        <nav className="path-links" aria-label={pt(lang).related}>
          <span className="label">{pt(lang).related}</span>
          {paths.map((t) => <Link key={t.id} href={`/${lang}${pathHref(t)}`}>{t.title[lang]} →</Link>)}
        </nav>
      )}
      {stotras.length > 0 && (
        <section>
          <h2>{n.stotraPath}</h2>
          {stotras.map((x) => <StotraCard key={x.id} lang={lang} s={x} />)}
        </section>
      )}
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
