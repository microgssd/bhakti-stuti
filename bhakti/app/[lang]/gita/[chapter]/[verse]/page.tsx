import Link from "next/link";
import PracticeBar from "@/components/practice/PracticeBar";
import InlineShree from "@/components/InlineShree";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { gitaBengaliScript, gitaChapter, gitaChapters, gitaVerse, nameIn, verseMeaning } from "@/lib/content";
import { LANGS, isLang, num, t, type Lang } from "@/lib/i18n";
import { toBengaliScript } from "@/lib/bengali-script";

export function generateStaticParams() {
  return LANGS.flatMap((lang) => gitaChapters().flatMap((c) => gitaChapter(c.n).map((v) => ({ lang, chapter: String(c.n), verse: String(v.verse) }))));
}
export function generateMetadata({ params }: { params: { chapter: string; verse: string } }): Metadata {
  const v = gitaVerse(Number(params.chapter), Number(params.verse));
  return { title: v ? `Bhagavad Gita ${v.ref}` : "Bhagavad Gita", description: v?.en };
}

export default function VersePage({ params }: { params: { lang: string; chapter: string; verse: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = Number(params.chapter), n = Number(params.verse);
  const v = gitaVerse(c, n);
  if (!v) notFound();
  const d = t(lang);
  const ch = gitaChapters()[c - 1];
  const m = verseMeaning(v, lang);
  // Word meanings and explanation only in the reader's own language (no English fallback mixed into Bengali).
  const words = (v.words ?? []).filter((w) => w[lang]);
  const explain = v.explain?.[lang];
  const total = gitaChapter(c).length;
  const prev = n > 1 ? `${c}/${n - 1}` : c > 1 ? `${c - 1}/${gitaChapters()[c - 2].verses}` : null;
  const next = n < total ? `${c}/${n + 1}` : c < 18 ? `${c + 1}/1` : null;
  const askQ = lang === "en" ? `Explain Bhagavad Gita ${v.ref} simply` : lang === "hi" ? `भगवद्गीता ${num(v.ref, lang)} को सरल भाषा में समझाइए` : `ভগবদ্গীতা ${num(v.ref, lang)} সহজ ভাষায় বুঝিয়ে দিন`;
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/gita`}>{d.gita.title}</Link> / <Link href={`/${lang}/gita/${c}`}>{d.gita.chapter} {num(c, lang)} · {nameIn(ch, lang)}</Link> / {d.gita.verse} {num(n, lang)}</p>
      <header className="page-top" style={{ borderBottom: "1px solid var(--rule)" }}>
        <span className="label">{lang === "en" ? `BG ${v.ref}` : `${d.gita.title} ${num(v.ref, lang)}`}</span>
        <h1>{d.gita.verse} {num(v.ref, lang)}</h1>
      </header>
      {v.preface && (
        <div className="notice" style={{ marginTop: 16 }}>
          {d.gita.preface}<br /><span className="sanskrit" lang="sa">{v.preface.devanagari}</span><br />{v.preface.en}
        </div>
      )}
      <section className="verse-card">
        <p className="sanskrit" lang="sa" style={{ margin: 0 }}>{v.devanagari}</p>
        {lang === "bn" && (
          <div className="verse-row">
            <span className="label">{d.gita.pronounce}</span>
            <p className="bn-sanskrit" lang="bn" style={{ margin: 0 }}>{gitaBengaliScript(v.ref) ?? toBengaliScript(v.devanagari)}</p>
          </div>
        )}
        <div className="verse-row">
          {lang === "bn" && <span className="label">{d.gita.iast}</span>}
          <p className="iast" style={{ margin: 0 }}>{v.iast}</p>
        </div>
      </section>
      <section style={{ padding: "28px 0", display: "flex", flexDirection: "column", gap: 14, borderBottom: "1px solid var(--rule)" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <span className="label">{d.gita.meaning}</span>
          {m.origin === "generated" && <span className="badge">{d.gita.reviewBadge}</span>}
        </div>
        {m.lang !== lang && <p className="notice" style={{ margin: 0 }}>{d.gita.noTranslation}</p>}
        <p className="meaning" style={{ margin: 0 }} lang={m.lang}>{m.text}</p>
        {words.length > 0 && (
          <div className="gita-words">
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <span className="label">{d.gita.words}</span>
              {v.origin[`words_${lang}` as "words_bn"] === "generated" && <span className="badge">{d.gita.reviewBadge}</span>}
            </div>
            <dl>
              {words.map((w, i) => (
                <div key={i}>
                  <dt lang={lang === "bn" ? "bn" : "sa"}>{lang === "bn" ? toBengaliScript(w.sa) : w.sa}</dt>
                  <dd lang={lang}>{w[lang]}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        {explain && (
          <div className="gita-explain">
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <span className="label">{d.gita.explain}</span>
              {v.origin[`explain_${lang}` as "explain_bn"] === "generated" && <span className="badge">{d.gita.reviewBadge}</span>}
            </div>
            {explain.split(/\n\n+/).map((p, i) => <p key={i} lang={lang}>{p}</p>)}
          </div>
        )}
        <PracticeBar lang={lang} save={`gita:${v.ref}`} listen={{ selector: ".verse-card .meaning", voice: lang === "hi" ? "hi-IN" : lang === "bn" ? "bn-IN" : "en-IN" }} />
        <InlineShree key={v.ref} lang={lang} question={askQ} label={d.gita.askAbout} refs={[`BG ${v.ref}`]} />
      </section>
      <div className="pager">
        {prev ? <Link className="btn" href={`/${lang}/gita/${prev}`}>← {d.gita.prev}</Link> : <span />}
        {next ? <Link className="btn solid" href={`/${lang}/gita/${next}`}>{d.gita.next} →</Link> : <span />}
      </div>
    </div>
  );
}
