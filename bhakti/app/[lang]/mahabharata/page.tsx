import Link from "next/link";
import type { Metadata } from "next";
import { nameIn, parvas } from "@/lib/content";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { isLang, num, t, type Lang } from "@/lib/i18n";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/mahabharata"][lang];
  return pageMeta(lang, "/mahabharata", { title: c.title, description: c.desc, image: c.image });
}

export default async function MbhIndex(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang);
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="deva-title" lang="sa">महाभारतम्</span>
        <h1>{d.mahabharata.title}</h1>
        <p>{d.mahabharata.sub}</p>
      </header>
      <ol className="ch-list" style={{ padding: "28px 0" }}>
        {parvas().map((p) => (
          <li key={p.slug}>
            <Link href={`/${lang}/mahabharata/${p.slug}`}>
              <span className="n">{String(p.book).padStart(2, "0")}</span>
              <span className="t"><b>{nameIn(p, lang)}</b><small lang="sa">{p.sa}</small></span>
              <span className="c">{num(p.sections, lang)} {d.mahabharata.sections}</span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mono muted">{d.mahabharata.credit}</p>
    </div>
  );
}
