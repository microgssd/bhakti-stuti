import Link from "next/link";
import type { Metadata } from "next";
import VerseJump from "@/components/VerseJump";
import { gitaChapterNames, gitaChapters, nameIn } from "@/lib/content";
import GitaSa, { saText } from "@/components/gita/GitaSa";
import GitaScriptToggle from "@/components/gita/GitaScriptToggle";
import { isLang, num, t, type Lang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Bhagavad Gita — all 18 chapters" };

export default function GitaIndex({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang);
  return (
    <div className="wrap">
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
