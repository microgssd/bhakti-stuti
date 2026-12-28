import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import { sevaT, SEVA_SHLOKA } from "@/lib/i18n-seva";
import SevaForm from "@/components/seva/SevaForm";
import { BookFlame, Corner, DiyaHero, HomeToran, Lotus, Marigold, Scripts, Shankh } from "@/components/seva/SevaIcons";
import { pageMeta } from "@/lib/site";
import { SHOW } from "@/lib/switches";
import { redirect } from "next/navigation";
export function generateStaticParams() { return [{ lang: "en" }, { lang: "hi" }, { lang: "bn" }]; }

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = sevaT(lang);
  return pageMeta(lang, "/seva", { title: s.metaTitle, description: s.metaDesc });
}

const GOES_ICONS = [BookFlame, Scripts, Shankh, HomeToran];

/** Seva: the mission, where support goes, and a quiet way to offer it. */
export default async function SevaPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!SHOW.seva) redirect(`/${lang}`); // switched off in lib/switches.ts
  const s = sevaT(lang);
  return (
    <div className="sv" data-lang={lang}>
      <section className="sv-hero">
        <svg className="sv-mand" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="96" /><circle cx="100" cy="100" r="80" /><circle cx="100" cy="100" r="58" /><circle cx="100" cy="100" r="34" />
          {Array.from({ length: 24 }, (_, i) => <path key={i} transform={`rotate(${i * 15} 100 100)`} d="M100 4 Q110 30 100 42 Q90 30 100 4" />)}
          {Array.from({ length: 12 }, (_, i) => <path key={"b" + i} transform={`rotate(${i * 30 + 15} 100 100)`} d="M100 22 Q108 44 100 66 Q92 44 100 22" />)}
        </svg>
        <div className="sv-fall" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <Marigold key={i} className={`sv-fall-f f${i}`} />)}
        </div>
        <div className="sv-hero-in">
          <DiyaHero className="sv-diya" />
          <p className="sv-kicker"><span>✦</span> {s.kicker} <span>✦</span></p>
          <h1>{s.title}</h1>
          <Lotus className="sv-lotus" />
          <p className="sv-lead">{s.lead}</p>
          <a href="#offer" className="sv-cta">{s.cta}</a>
        </div>
      </section>

      <section className="sv-paper">
        <Corner className="sv-corner tl" /><Corner className="sv-corner tr" /><Corner className="sv-corner bl" /><Corner className="sv-corner br" />
        <p className="sv-shloka" lang={lang === "bn" ? "bn" : "sa"}>
          {(lang === "bn" ? SEVA_SHLOKA.beng : SEVA_SHLOKA.deva).split("\n").map((l, i) => <span key={i}>{l}</span>)}
        </p>
        <p className="sv-meaning">{s.shlokaMeaning}</p>
        <p className="sv-ref">— {s.shlokaRef}</p>
      </section>

      <section className="sv-goes">
        <h2>{s.goesTitle}</h2>
        <p className="sv-goes-lead">{s.goesLead}</p>
        <div className="sv-goes-grid">
          {s.goes.map(([title, text], i) => {
            const Ic = GOES_ICONS[i];
            return (
              <div key={i} className="sv-goes-card">
                <span className="sv-goes-ic"><Ic /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="sv-offer" id="offer">
        <SevaForm lang={lang} />
      </section>
    </div>
  );
}
