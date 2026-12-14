import Link from "next/link";
import InlineShree from "@/components/InlineShree";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { mahabharataImage, nameIn, parva } from "@/lib/content";
import ChapterImage from "@/components/ramayana/ChapterImage";
import { isLang, num, t, type Lang } from "@/lib/i18n";

// Built on a chapter's first visit, then served from Vercel's CDN (rebuilt at most once a week, and on every deploy).
export const revalidate = 604800;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export function generateMetadata({ params }: { params: { parva: string; section: string } }): Metadata {
  const p = parva(params.parva);
  return { title: p ? `${p.en} · Section ${params.section}` : "Mahabharata" };
}

export default function SectionPage({ params }: { params: { lang: string; parva: string; section: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const p = parva(params.parva);
  const idx = p ? p.sections.findIndex((s) => s.n === Number(params.section)) : -1;
  if (!p || idx < 0) notFound();
  const d = t(lang);
  const s = p.sections[idx];
  const prev = p.sections[idx - 1], next = p.sections[idx + 1];
  const img = mahabharataImage(p.slug, s.n);
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/mahabharata`}>{d.mahabharata.title}</Link> / <Link href={`/${lang}/mahabharata/${p.slug}`}>{nameIn(p, lang)}</Link> / {d.mahabharata.section} {s.n}</p>
      <header className="page-top ram-head" style={{ borderBottom: "1px solid var(--rule)" }}>
        <div>
          <span className="label">MBH {p.book}.{s.n}</span>
          <h1>{nameIn(p, lang)} · {d.mahabharata.section} {num(s.n, lang)}</h1>
        </div>
        {img && <ChapterImage img={img} alt={img.title} variant="figure" />}
      </header>
      {lang !== "en" && !s[lang] && <p className="notice" style={{ marginTop: 20 }}>{d.gita.noTranslation}</p>}
      <article className="reading" lang={lang !== "en" && s[lang] ? lang : "en"}>{((lang !== "en" && s[lang]) || s.paras).map((para, i) => <p key={i}>{para}</p>)}</article>
      <div style={{ padding: "8px 0 4px" }}>
        <InlineShree key={`${p.book}.${s.n}`} lang={lang} label={d.misc.explain} refs={[`MBH ${p.book}.${s.n}`]}
          question={d.misc.explainSection.replace("{ref}", `${p.book}.${s.n}`)} />
      </div>
      <div className="pager">
        {prev ? <Link className="btn" href={`/${lang}/mahabharata/${p.slug}/${prev.n}`}>← {d.mahabharata.section} {prev.n}</Link> : <span />}
        {next ? <Link className="btn solid" href={`/${lang}/mahabharata/${p.slug}/${next.n}`}>{d.mahabharata.section} {next.n} →</Link> : <span />}
      </div>
      <p className="mono muted">{d.mahabharata.credit}</p>
    </div>
  );
}
