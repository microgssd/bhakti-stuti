import Link from "next/link";
import PracticeBar from "@/components/practice/PracticeBar";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import InlineShree from "@/components/InlineShree";
import EditionBar from "@/components/ramayana/EditionBar";
import ManasText from "@/components/ramayana/ManasText";
import { editionCounts, kanda, manas } from "@/lib/content";
import { isLang, num, t, type Lang } from "@/lib/i18n";
import { ramT } from "@/lib/i18n-ramayana";
import { clip, pageMeta } from "@/lib/site";


// Built on a chapter's first visit, then served from Vercel's CDN (rebuilt at most once a week, and on every deploy).
export const revalidate = 604800;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export async function generateMetadata(props: { params: Promise<{ lang: string; kanda: string; n: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const m = manas(params.kanda);
  const sec = m?.sections.find((x) => x.n === Number(params.n));
  if (!m || !sec) return { title: "Ramcharitmanas" };
  const lines = sec.blocks.flatMap((b) => b.lines).slice(0, 4).join(" ");
  return pageMeta(lang, `/ramayana/${params.kanda}/manas/${sec.n}`, {
    title: lang === "en" ? `Ramcharitmanas · ${m.title} · Doha ${sec.n}` : lang === "hi" ? `श्रीरामचरितमानस · ${m.title} · दोहा ${sec.n}` : `রামচরিতমানস · ${m.title} · দোহা ${String(sec.n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d])}`,
    description: clip(lines, 158), image: "/og/ramayana.jpg", type: "article",
  });
}

export default async function ManasPage(props: { params: Promise<{ lang: string; kanda: string; n: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const k = kanda(params.kanda);
  const m = k && manas(k.slug);
  const idx = m ? m.sections.findIndex((s) => s.n === Number(params.n)) : -1;
  if (!k || !m || idx < 0) notFound();
  const r = ramT(lang);
  const s = m.sections[idx];
  const prev = m.sections[idx - 1], next = m.sections[idx + 1];
  const base = `/${lang}/ramayana/${k.slug}`;
  const counts = editionCounts(k.slug);
  const links = {
    manas: `${base}?ed=manas`,
    ...(counts.en ? { en: `${base}?ed=en` } : {}),
    ...(counts.sa ? { sa: `${base}?ed=sa` } : {}),
    ...(counts.kb ? { kb: `${base}?ed=kb` } : {}),
  };
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/ramayana?ed=manas`}>{r.title}</Link> / <Link href={`${base}?ed=manas`} lang="hi">{m.title}</Link> / {r.section} {num(s.n, lang)}</p>
      <header className="page-top" style={{ borderBottom: "1px solid var(--rule)" }}>
        <span className="label" lang="hi">श्रीरामचरितमानस · {m.title}</span>
        <h1 lang="hi">{m.title} — दोहा {num(s.n, "hi")}</h1>
      </header>
      <EditionBar lang={lang} current="manas" links={links} />
      <PracticeBar lang={lang} read={`manas:${k.slug}:${s.n}`} save={`manas:${k.slug}:${s.n}`} listen={{ selector: ".manas", voice: "hi-IN" }} />
      <ManasText blocks={s.blocks} lang={lang} />
      <div style={{ padding: "8px 0 4px" }}>
        <InlineShree key={`rcm-${k.book}.${s.n}`} lang={lang} label={t(lang).misc.explain} refs={[`RCM ${k.book}.${s.n}`]}
          question={r.explainManas.replace("{kanda}", m.title).replace("{n}", String(s.n))} />
      </div>
      <div className="pager">
        {prev ? <Link className="btn" href={`${base}/manas/${prev.n}`}>← {r.section} {num(prev.n, lang)}</Link> : <span />}
        {next ? <Link className="btn solid" href={`${base}/manas/${next.n}`}>{r.section} {num(next.n, lang)} →</Link> : <span />}
      </div>
      <p className="mono muted">{r.credits.manas}</p>
    </div>
  );
}
