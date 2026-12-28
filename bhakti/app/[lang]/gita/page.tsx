import Link from "next/link";
import type { Metadata } from "next";
import VerseJump from "@/components/VerseJump";
import { gitaChapterNames, gitaChapters, nameIn } from "@/lib/content";
import GitaSa, { saText } from "@/components/gita/GitaSa";
import GitaScriptToggle from "@/components/gita/GitaScriptToggle";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { abs } from "@/lib/site";
import JsonLd from "@/components/seo/JsonLd";
import { isLang, num, t, type Lang } from "@/lib/i18n";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/gita"][lang];
  return pageMeta(lang, "/gita", { title: c.title, description: c.desc, image: c.image });
}

export default async function GitaIndex(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang);
  return (
    <div className="wrap">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Book", "@id": abs(`/${lang}/gita#book`), name: "Bhagavad Gita", alternateName: ["Srimad Bhagavad Gita", "श्रीमद्भगवद्गीता", "শ্রীমদ্ভগবদ্গীতা"], inLanguage: ["sa", lang], url: abs(`/${lang}/gita`),
        hasPart: gitaChapters().map((c) => ({ "@type": "Chapter", position: c.n, name: `${c.n}. ${c.en} (${c.translit})`, url: abs(`/${lang}/gita/${c.n}`) })) }} />
      <header className="page-top">
        <GitaSa as="span" className="deva-title" text={saText("श्रीमद्भगवद्गीता", "শ্রীমদ্ভগবদ্গীতা", "Śrīmad Bhagavad Gītā")} />
        <h1>{d.gita.title}</h1>
        <p>{d.gita.sub}</p>
        <VerseJump lang={lang} label={d.gita.jump} />
      </header>
      <GitaScriptToggle lang={lang} />
      <ol className="ch-list" style={{ padding: "28px 0" }}>
        {gitaChapters().map((c) => (
          <li key={c.n}>
            <Link href={`/${lang}/gita/${c.n}`}>
              <span className="n">{num(String(c.n).padStart(2, "0"), lang)}</span>
              <span className="t"><b>{nameIn(c, lang)}</b><small><GitaSa as="span" text={saText(c.sa, gitaChapterNames(c.n).bn, gitaChapterNames(c.n).iast)} /></small></span>
              <span className="c">{num(c.verses, lang)} {d.gita.verses}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
