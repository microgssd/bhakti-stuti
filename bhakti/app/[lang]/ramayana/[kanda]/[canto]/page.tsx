import Link from "next/link";
import PracticeBar from "@/components/practice/PracticeBar";
import InlineShree from "@/components/InlineShree";
import VerseFlow from "@/components/VerseFlow";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { duttSectionForSarga, editionCounts, griffithCantoSarga, kanda, krittibas, nameIn, ramayanaImage, sargaMatchesCanto, valmikiSa } from "@/lib/content";
import EditionBar from "@/components/ramayana/EditionBar";
import ChapterImage from "@/components/ramayana/ChapterImage";
import { ramT } from "@/lib/i18n-ramayana";
import { isLang, t, type Lang } from "@/lib/i18n";
import { clip, pageMeta } from "@/lib/site";

// Built on a chapter's first visit, then served from Vercel's CDN (rebuilt at most once a week, and on every deploy).
export const revalidate = 604800;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata(props: { params: Promise<{ lang: string; kanda: string; canto: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const k = kanda(params.kanda);
  const c = k?.cantos.find((x) => x.n === Number(params.canto));
  if (!k || !c) return { title: "Ramayana" };
  const first = (c as { text?: string; paras?: string[] }).paras?.[0] ?? (c as { text?: string }).text ?? "";
  return pageMeta(lang, `/ramayana/${k.slug}/${c.n}`, { title: `Ramayana · ${k.en} · Canto ${c.n}: ${c.title}`, description: first ? clip(first, 158) : `${k.en}, Canto ${c.n}: ${c.title} — Valmiki's Ramayana in Griffith's English.`, image: "/og/ramayana.jpg", type: "article" });
}

export default async function CantoPage(props: { params: Promise<{ lang: string; kanda: string; canto: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const k = kanda(params.kanda);
  const idx = k ? k.cantos.findIndex((x) => x.n === Number(params.canto)) : -1;
  if (!k || idx < 0) notFound();
  const d = t(lang);
  const c = k.cantos[idx];
  const prev = k.cantos[idx - 1], next = k.cantos[idx + 1];
  const counts = editionCounts(k.slug);
  const img = ramayanaImage(k.slug, c.n, "en");
  const base = `/${lang}/ramayana/${k.slug}`;
  const aligned = sargaMatchesCanto(k.slug) && valmikiSa(k.slug)?.sargas.some((s) => s.n === c.n);
  const sargaN = ramayanaImage(k.slug, c.n, "en") ? (aligned ? c.n : griffithCantoSarga(k.slug, c.n)) : undefined;
  const duttN = sargaN ? duttSectionForSarga(k.slug, sargaN)?.n : undefined;
  const links = {
    en: base,
    ...(counts.dutt ? { dutt: duttN ? `${base}/dutt/${duttN}` : `${base}?ed=dutt` } : {}),
    ...(counts.sa ? { sa: aligned ? `${base}/sarga/${c.n}` : `${base}?ed=sa` } : {}),
    ...(counts.manas ? { manas: `${base}?ed=manas` } : {}),
    ...(counts.kb ? { kb: `${base}?ed=kb` } : {}),
  };
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/ramayana`}>{d.ramayana.title}</Link> / <Link href={`/${lang}/ramayana/${k.slug}?ed=en`}>{nameIn(k, lang)}</Link> / {d.ramayana.canto} {c.n}</p>
      <header className="page-top ram-head" style={{ borderBottom: "1px solid var(--rule)" }}>
        <div>
          <span className="label">RAM {k.book}.{c.n}</span>
          <h1>{c.title}</h1>
        </div>
        {img && <ChapterImage img={img} alt={c.title} variant="figure" />}
      </header>
      <EditionBar lang={lang} current="en" links={links} />
      {lang !== "en" && !c[lang] && (
        <p className="notice" style={{ marginTop: 20 }}>
          {d.gita.noTranslation}
          {lang === "bn" && krittibas(k.slug) && <> <Link href={`/${lang}/ramayana/${k.slug}?ed=kb`}>{d.misc.krittibas} →</Link></>}
        </p>
      )}
      <PracticeBar lang={lang} read={`ram:${k.slug}:${c.n}`} save={`ram:${k.slug}:${c.n}`} listen={{ selector: ".verse-flow", voice: lang !== "en" && c[lang] ? (lang === "hi" ? "hi-IN" : "bn-IN") : "en-IN" }} />
      <VerseFlow lang={lang !== "en" && c[lang] ? lang : "en"} text={(lang !== "en" && c[lang]) || c.text} />
      <div style={{ padding: "8px 0 4px" }}>
        <InlineShree key={`${k.book}.${c.n}`} lang={lang} label={d.misc.explain} refs={[`RAM ${k.book}.${c.n}`]}
          question={d.misc.explainCanto.replace("{ref}", `${k.book}.${c.n}`).replace("{title}", c.title)} />
      </div>
      <div className="pager">
        {prev ? <Link className="btn" href={`/${lang}/ramayana/${k.slug}/${prev.n}`}>← {prev.n}. {prev.title}</Link> : <span />}
        {next ? <Link className="btn solid" href={`/${lang}/ramayana/${k.slug}/${next.n}`}>{next.n}. {next.title} →</Link> : <span />}
      </div>
      <p className="mono muted">{ramT(lang).credits.en}</p>
    </div>
  );
}
