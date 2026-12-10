import Link from "next/link";
import PracticeBar from "@/components/practice/PracticeBar";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { gitaChapter, gitaChapters, nameIn, verseMeaning } from "@/lib/content";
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
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/gita`}>{d.gita.title}</Link> / {d.gita.chapter} {num(n, lang)}</p>
      <header className="page-top">
        <span className="deva-title" lang="sa">{ch.sa}</span>
        <h1>{num(n, lang)}. {nameIn(ch, lang)}</h1>
        <p className="mono">{ch.translit} · {num(ch.verses, lang)} {d.gita.verses}</p>
      </header>
      <PracticeBar lang={lang} read={`gita:ch${n}`} />
      <ol className="verse-list">
        {verses.map((v) => (
          <li key={v.ref}>
            <Link href={`/${lang}/gita/${n}/${v.verse}`}>
              <span className="ref">{num(v.ref, lang)}</span>
              <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="sanskrit" lang="sa" style={{ fontSize: 18 }}>{v.devanagari}</span>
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
