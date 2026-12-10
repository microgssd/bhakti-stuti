import Link from "next/link";
import type { Metadata } from "next";
import { nameIn, parvas } from "@/lib/content";
import { isLang, num, t, type Lang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Mahabharata" };

export default function MbhIndex({ params }: { params: { lang: string } }) {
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
