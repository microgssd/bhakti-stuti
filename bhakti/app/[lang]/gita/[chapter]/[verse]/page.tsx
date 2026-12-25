import Link from "next/link";
import PracticeBar from "@/components/practice/PracticeBar";
import InlineShree from "@/components/InlineShree";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { gitaBengaliScript, gitaChapter, gitaChapters, gitaVerse, nameIn, verseMeaning } from "@/lib/content";
import { LANGS, isLang, num, t, type Lang } from "@/lib/i18n";
import { toIast } from "@/lib/iast";
import { abs, pageMeta } from "@/lib/site";
import JsonLd, { breadcrumbs } from "@/components/seo/JsonLd";
import GitaSa, { saText } from "@/components/gita/GitaSa";
import { GitaAudioNote, GitaPlay } from "@/components/gita/GitaAudio";
import GitaScriptToggle from "@/components/gita/GitaScriptToggle";

export function generateStaticParams() {
  return LANGS.flatMap((lang) => gitaChapters().flatMap((c) => gitaChapter(c.n).map((v) => ({ lang, chapter: String(c.n), verse: String(v.verse) }))));
}
export async function generateMetadata(
  props: { params: Promise<{ lang: string; chapter: string; verse: string }> }
): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const v = gitaVerse(Number(params.chapter), Number(params.verse));
  if (!v) return {};
  const ch = gitaChapters()[v.chapter - 1];
  const title =
    lang === "en" ? `Bhagavad Gita ${v.ref} — Sanskrit verse with meaning`
    : lang === "hi" ? `भगवद्गीता अध्याय ${v.chapter} श्लोक ${v.verse} — अर्थ सहित`
    : `ভগবদ্গীতা অধ্যায় ${num(v.chapter, lang)} শ্লোক ${num(v.verse, lang)} — বাংলা অর্থসহ`;
  const lead = lang === "en" ? `Gita ${v.ref} (${ch.en}): ` : lang === "hi" ? `गीता ${v.ref} (${nameIn(ch, lang)}): ` : `গীতা ${num(v.ref, lang)} (${nameIn(ch, lang)}): `;
  return pageMeta(lang, `/gita/${v.chapter}/${v.verse}`, { title, description: lead + verseMeaning(v, lang).text, image: "/og/gita.jpg", type: "article" });
}

export default async function VersePage(
  props: { params: Promise<{ lang: string; chapter: string; verse: string }> }
) {
  const params = await props.params;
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
      <JsonLd data={[
        breadcrumbs([[d.gita.title, abs(`/${lang}/gita`)], [`${d.gita.chapter} ${num(c, lang)} · ${nameIn(ch, lang)}`, abs(`/${lang}/gita/${c}`)], [`${d.gita.verse} ${num(v.ref, lang)}`, abs(`/${lang}/gita/${c}/${n}`)]]),
        { "@context": "https://schema.org", "@type": "CreativeWork", "@id": abs(`/${lang}/gita/${c}/${n}#verse`), name: `Bhagavad Gita ${v.ref}`, inLanguage: lang,
          text: v.devanagari, abstract: m.text, isPartOf: { "@type": "Book", name: "Bhagavad Gita", alternateName: ["श्रीमद्भगवद्गीता", "শ্রীমদ্ভগবদ্গীতা"], url: abs(`/${lang}/gita`) },
          position: n, url: abs(`/${lang}/gita/${c}/${n}`) },
      ]} />
      <p className="crumbs"><Link href={`/${lang}/gita`}>{d.gita.title}</Link> / <Link href={`/${lang}/gita/${c}`}>{d.gita.chapter} {num(c, lang)} · {nameIn(ch, lang)}</Link> / {d.gita.verse} {num(n, lang)}</p>
      <header className="page-top" style={{ borderBottom: "1px solid var(--rule)" }}>
        <span className="label">{lang === "en" ? `BG ${v.ref}` : `${d.gita.title} ${num(v.ref, lang)}`}</span>
        <h1>{d.gita.verse} {num(v.ref, lang)}</h1>
      </header>
      <GitaScriptToggle lang={lang} />
      {v.preface && (
        <div className="notice" style={{ marginTop: 16 }}>
          {d.gita.preface}<br /><GitaSa as="span" className="sanskrit" text={saText(v.preface.devanagari)} /><br />{v.preface.en}
        </div>
      )}
      <section className="verse-card">
        <GitaSa className="sanskrit gs-main" text={saText(v.devanagari, gitaBengaliScript(v.ref))} />
        <GitaPlay lang={lang} vref={v.ref} queue={[v.ref]} wide />
        <GitaAudioNote lang={lang} />
        <div className="verse-row gs-pron">
          <span className="label">{d.gita.iast}</span>
          <p className="iast" style={{ margin: 0 }} lang="sa-Latn">{toIast(v.devanagari)}</p>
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
                  <dt><GitaSa as="span" text={saText(w.sa)} /></dt>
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
