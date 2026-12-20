import Link from "next/link";
import PracticeBar from "@/components/practice/PracticeBar";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { gitaBengaliScript, gitaChapter, gitaChapterNames, gitaChapters, nameIn, verseMeaning } from "@/lib/content";
import GitaSa, { saText } from "@/components/gita/GitaSa";
import GitaScriptToggle from "@/components/gita/GitaScriptToggle";
import { LANGS, isLang, num, t, type Lang } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGS.flatMap((lang) => Array.from({ length: 18 }, (_, i) => ({ lang, chapter: String(i + 1) })));
}
export function generateMetadata({ params }: { params: { chapter: string } }): Metadata {
  const c = gitaChapters()[Number(params.chapter) - 1];
  return { title: c ? `Bhagavad Gita Chapter ${c.n}: ${c.en}` : "Bhagavad Gita" };
}

export default function ChapterPage({ params }: { params: { lang: string; chapter: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const n = Number(params.chapter);
  const ch = gitaChapters()[n - 1];
  if (!ch) notFound();
  const d = t(lang);
  const verses = gitaChapter(n);
  const names = gitaChapterNames(n);
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/gita`}>{d.gita.title}</Link> / {d.gita.chapter} {num(n, lang)}</p>
      <header className="page-top">
        <GitaSa as="span" className="deva-title" text={saText(ch.sa, names.bn, names.iast)} />
        <h1>{num(n, lang)}. {nameIn(ch, lang)}</h1>
        <p className="mono">{ch.translit} · {num(ch.verses, lang)} {d.gita.verses}</p>
      </header>
      <PracticeBar lang={lang} read={`gita:ch${n}`} />
      <GitaScriptToggle lang={lang} />
      <ol className="verse-list">
        {verses.map((v) => (
          <li key={v.ref}>
            <Link href={`/${lang}/gita/${n}/${v.verse}`}>
              <span className="ref">{num(v.ref, lang)}</span>
              <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <GitaSa as="span" className="sanskrit gs-list" text={saText(v.devanagari, gitaBengaliScript(v.ref))} />
                <span style={{ fontSize: 16 }}>{verseMeaning(v, lang).text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <div className="pager">
        {n > 1 ? <Link className="btn" href={`/${lang}/gita/${n - 1}`}>← {d.gita.chapter} {num(n - 1, lang)}</Link> : <span />}
        {n < 18 ? <Link className="btn solid" href={`/${lang}/gita/${n + 1}`}>{d.gita.chapter} {num(n + 1, lang)} →</Link> : <span />}
      </div>
    </div>
  );
}
