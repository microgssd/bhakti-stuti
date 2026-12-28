import Link from "next/link";
import PracticeBar from "@/components/practice/PracticeBar";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { gitaBengaliScript, gitaChapter, gitaChapterNames, gitaChapters, nameIn, verseMeaning } from "@/lib/content";
import GitaSa, { saText } from "@/components/gita/GitaSa";
import { GitaPlay, GitaAudioNote } from "@/components/gita/GitaAudio";
import GitaScriptToggle from "@/components/gita/GitaScriptToggle";
import { abs, pageMeta } from "@/lib/site";
import JsonLd, { breadcrumbs } from "@/components/seo/JsonLd";
import { LANGS, isLang, num, t, type Lang } from "@/lib/i18n";

export function generateStaticParams() {
  return LANGS.flatMap((lang) => Array.from({ length: 18 }, (_, i) => ({ lang, chapter: String(i + 1) })));
}
export async function generateMetadata(props: { params: Promise<{ lang: string; chapter: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = gitaChapters()[Number(params.chapter) - 1];
  if (!c) return {};
  const title =
    lang === "en" ? `Bhagavad Gita Chapter ${c.n}: ${c.en} (${c.translit}) — all ${c.verses} verses`
    : lang === "hi" ? `भगवद्गीता अध्याय ${c.n}: ${nameIn(c, lang)} — सभी ${c.verses} श्लोक अर्थ सहित`
    : `ভগবদ্গীতা অধ্যায় ${num(c.n, lang)}: ${nameIn(c, lang)} — ${num(c.verses, lang)}টি শ্লোক বাংলা অর্থসহ`;
  const first = verseMeaning(gitaChapter(c.n)[0], lang).text;
  const desc =
    lang === "en" ? `Read Chapter ${c.n} of the Bhagavad Gita, ${c.en}, verse by verse with Sanskrit and meaning. It opens: ${first}`
    : lang === "hi" ? `भगवद्गीता का अध्याय ${c.n}, ${nameIn(c, lang)}, हर श्लोक संस्कृत और हिंदी अर्थ के साथ पढ़ें। आरम्भ: ${first}`
    : `ভগবদ্গীতার অধ্যায় ${num(c.n, lang)}, ${nameIn(c, lang)}, প্রতিটি শ্লোক সংস্কৃত ও বাংলা অর্থসহ পড়ুন। শুরু: ${first}`;
  return pageMeta(lang, `/gita/${c.n}`, { title, description: desc, image: "/og/gita.jpg" });
}

export default async function ChapterPage(props: { params: Promise<{ lang: string; chapter: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const n = Number(params.chapter);
  const ch = gitaChapters()[n - 1];
  if (!ch) notFound();
  const d = t(lang);
  const verses = gitaChapter(n);
  const names = gitaChapterNames(n);
  const refs = verses.map((v) => v.ref);
  return (
    <div className="wrap">
      <JsonLd data={breadcrumbs([[d.gita.title, abs(`/${lang}/gita`)], [`${d.gita.chapter} ${num(n, lang)} · ${nameIn(ch, lang)}`, abs(`/${lang}/gita/${n}`)]])} />
      <p className="crumbs"><Link href={`/${lang}/gita`}>{d.gita.title}</Link> / {d.gita.chapter} {num(n, lang)}</p>
      <header className="page-top">
        <GitaSa as="span" className="deva-title" text={saText(ch.sa, names.bn, names.iast)} />
        <h1>{num(n, lang)}. {nameIn(ch, lang)}</h1>
        <p className="mono">{ch.translit} · {num(ch.verses, lang)} {d.gita.verses}</p>
      </header>
      <GitaAudioNote lang={lang} />
      <PracticeBar lang={lang} read={`gita:ch${n}`} />
      <GitaScriptToggle lang={lang} />
      <ol className="verse-list has-audio">
        {verses.map((v) => (
          <li key={v.ref}>
            <Link href={`/${lang}/gita/${n}/${v.verse}`}>
              <span className="ref">{num(v.ref, lang)}</span>
              <span style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <GitaSa as="span" className="sanskrit gs-list" text={saText(v.devanagari, gitaBengaliScript(v.ref))} />
                <span style={{ fontSize: 16 }}>{verseMeaning(v, lang).text}</span>
              </span>
            </Link>
            <GitaPlay lang={lang} vref={v.ref} queue={refs} />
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
