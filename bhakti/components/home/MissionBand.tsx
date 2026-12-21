import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { sevaT } from "@/lib/i18n-seva";
import { BookFlame, DiyaHero, HomeToran, Lotus, Scripts, Shankh } from "@/components/seva/SevaIcons";

const ICONS = [BookFlame, Scripts, Shankh, HomeToran];
const MORE: Record<Lang, string> = { en: "Read our sankalp", hi: "हमारा संकल्प पढ़ें", bn: "আমাদের সংকল্প পড়ুন" };

/** Home page: our mission (sankalp) and a way to offer seva. The full story lives on /seva. */
export default function MissionBand({ lang }: { lang: Lang }) {
  const s = sevaT(lang);
  return (
    <section className="mb" aria-labelledby="mb-h" data-lang={lang}>
      <svg className="mb-mand" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="96" /><circle cx="100" cy="100" r="72" /><circle cx="100" cy="100" r="44" />
        {Array.from({ length: 24 }, (_, i) => <path key={i} transform={`rotate(${i * 15} 100 100)`} d="M100 4 Q110 30 100 42 Q90 30 100 4" />)}
      </svg>
      <div className="mb-in">
        <div className="mb-art"><DiyaHero className="mb-diya" /></div>
        <div className="mb-text">
          <p className="mb-kicker">✦ {s.kicker} ✦</p>
          <h2 id="mb-h">{s.title}</h2>
          <Lotus className="mb-lotus" />
          <p className="mb-lead">{s.lead}</p>
          <ul className="mb-goes">
            {s.goes.map(([title], i) => {
              const Ic = ICONS[i];
              return <li key={i}><span className="mb-ic"><Ic /></span>{title}</li>;
            })}
          </ul>
          <div className="mb-cta">
            <Link href={`/${lang}/seva#offer`} className="mb-btn">🪔 {s.cta}</Link>
            <Link href={`/${lang}/seva`} className="mb-more">{MORE[lang]} →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
