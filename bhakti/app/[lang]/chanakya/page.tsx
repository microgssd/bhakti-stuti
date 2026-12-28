import type { Metadata } from "next";
import Link from "next/link";
import { isLang, type Lang } from "@/lib/i18n";
import { ct } from "@/lib/i18n-chanakya";
import { CHANAKYA, CHANAKYA_TOTAL } from "@/lib/chanakya";
import { pageMeta } from "@/lib/site";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = ct(lang);
  return pageMeta(lang, "/chanakya", { title: `${s.title} — ${s.sub}`, description: s.metaDesc, image: "/og/chanakya.jpg" });
}

const num = (n: number, lang: Lang) => (lang === "bn" ? String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d]) : String(n));

export default async function ChanakyaHub(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = ct(lang);
  const first = CHANAKYA.find((c) => c.verses.length);
  return (
    <div className="cn" data-lang={lang}>
      <section className="cn-hero">
        <picture>
          <source media="(max-width: 700px)" srcSet="/img/chanakya/chanakya-900.webp" />
          <img src="/img/chanakya/chanakya-1600.webp" alt="" width={1600} height={900} className="cn-hero-img" fetchPriority="high" />
        </picture>
        <div className="cn-hero-shade" aria-hidden="true" />
        <div className="cn-hero-in">
          <p className="cn-kicker">✦ {lang === "en" ? "चाणक्य नीति" : "Chanakya Niti"} ✦</p>
          <h1>{s.title}</h1>
          <p className="cn-sub">{s.sub}</p>
          {first && <Link className="cn-start" href={`/${lang}/chanakya/${first.n}`}>{s.start} →</Link>}
        </div>
      </section>

      <div className="wrap cn-body">
        <p className="cn-intro">{s.intro}</p>
        <aside className="cn-era-box">
          <h2>{s.eraTitle}</h2>
          <p>{s.eraIntro}</p>
        </aside>

        <h2 className="cn-h2">{s.chapters} <small>· {s.verses(CHANAKYA_TOTAL).replace(/\d+/, (d) => num(+d, lang))}</small></h2>
        <ol className="cn-grid">
          {CHANAKYA.map((c) => {
            const ready = c.verses.length > 0;
            const inner = (
              <>
                <span className="cn-ch-n">{num(c.n, lang)}</span>
                <span className="cn-ch-t">{s.chapter(c.n).replace(/\d+/, (d) => num(+d, lang))}</span>
                <span className="cn-ch-c">{ready ? s.verses(c.verses.length).replace(/\d+/, (d) => num(+d, lang)) : s.soon}</span>
                {ready && <span className="cn-ch-first" lang="sa">{c.verses[0].sa.split("\n")[0].replace(/\s*[।॥].*$/, "")}</span>}
              </>
            );
            return (
              <li key={c.n}>
                {ready ? <Link href={`/${lang}/chanakya/${c.n}`} className="cn-ch">{inner}</Link> : <span className="cn-ch soon" aria-disabled="true">{inner}</span>}
              </li>
            );
          })}
        </ol>
        <p className="cn-src">{s.source}</p>
        <p><Link href={`/${lang}/ask`} className="cn-ask">✦ {s.ask}</Link></p>
      </div>
    </div>
  );
}
