import Link from "next/link";
import type { Metadata } from "next";
import { kandas, nameIn } from "@/lib/content";
import { isLang, num, t, type Lang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Ramayana of Valmiki" };

export default function RamayanaIndex({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang);
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="deva-title" lang="sa">श्रीमद्वाल्मीकीयरामायणम्</span>
        <h1>{d.ramayana.title}</h1>
        <p>{d.ramayana.sub}</p>
      </header>
      <ol className="ch-list" style={{ padding: "28px 0" }}>
        {kandas().map((k) => (
          <li key={k.slug}>
            <Link href={`/${lang}/ramayana/${k.slug}`}>
              <span className="n">{String(k.book).padStart(2, "0")}</span>
              <span className="t"><b>{nameIn(k, lang)}</b><small lang="sa">{k.sa}</small></span>
              <span className="c">{k.cantos ? `${num(k.cantos, lang)} ${d.ramayana.cantos}` : "—"}</span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="mono muted">{d.ramayana.credit}</p>
    </div>
  );
}
