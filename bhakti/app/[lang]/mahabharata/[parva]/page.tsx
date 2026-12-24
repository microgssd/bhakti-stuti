import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { mahabharataImage, nameIn, parva, parvas } from "@/lib/content";
import ChapterImage from "@/components/ramayana/ChapterImage";
import { isLang, num, t, type Lang } from "@/lib/i18n";
import { clip, pageMeta } from "@/lib/site";

// All 18 parva lists are built at deploy time (x3 languages) and served from the CDN.
export const revalidate = 604800;
export function generateStaticParams() {
  return parvas().map((p) => ({ parva: p.slug }));
}

export async function generateMetadata(props: { params: Promise<{ lang: string; parva: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const p = parva(params.parva);
  if (!p) return { title: "Mahabharata" };
  const name = nameIn(p, lang);
  return pageMeta(lang, `/mahabharata/${p.slug}`, {
    title: lang === "en" ? `Mahabharata · ${p.en} — all ${p.sections.length} sections` : lang === "hi" ? `महाभारत · ${name} — सभी ${p.sections.length} अध्याय` : `মহাভারত · ${name} — ${p.sections.length}টি অধ্যায়`,
    description: p.sections[0]?.paras[0] ? clip(p.sections[0].paras[0], 158) : `${p.en} of the Mahabharata.`, image: "/og/mahabharata.jpg",
  });
}

export default async function ParvaPage(props: { params: Promise<{ lang: string; parva: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const p = parva(params.parva);
  if (!p) notFound();
  const d = t(lang);
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/mahabharata`}>{d.mahabharata.title}</Link> / {nameIn(p, lang)}</p>
      <header className="page-top">
        <span className="deva-title" lang="sa">{p.sa}</span>
        <h1>{nameIn(p, lang)}</h1>
        <p className="mono">{num(p.sections.length, lang)} {d.mahabharata.sections}</p>
      </header>
      <ol className="toc with-thumbs" style={{ padding: "24px 0" }}>
        {p.sections.map((s) => {
          const img = mahabharataImage(p.slug, s.n);
          return (
            <li key={s.n}>
              <Link href={`/${lang}/mahabharata/${p.slug}/${s.n}`}>
                <span className="n">{s.n}</span>
                {img ? <ChapterImage img={img} alt="" variant="thumb" /> : <span className="ram-thumb" aria-hidden="true" />}
                <span>{img ? <b style={{ display: "block" }}>{img.title}</b> : null}{s.paras[0].slice(0, 70)}…</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p className="mono muted">{d.mahabharata.credit}</p>
    </div>
  );
}
