import Link from "next/link";
import InlineShree from "@/components/InlineShree";
import VerseFlow from "@/components/VerseFlow";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { kanda, krittibas, nameIn } from "@/lib/content";
import { isLang, t, type Lang } from "@/lib/i18n";

export function generateMetadata({ params }: { params: { kanda: string; canto: string } }): Metadata {
  const k = kanda(params.kanda);
  const c = k?.cantos.find((x) => x.n === Number(params.canto));
  return { title: k && c ? `${k.en} · Canto ${c.n}: ${c.title}` : "Ramayana" };
}

export default function CantoPage({ params }: { params: { lang: string; kanda: string; canto: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const k = kanda(params.kanda);
  const idx = k ? k.cantos.findIndex((x) => x.n === Number(params.canto)) : -1;
  if (!k || idx < 0) notFound();
  const d = t(lang);
  const c = k.cantos[idx];
  const prev = k.cantos[idx - 1], next = k.cantos[idx + 1];
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/ramayana`}>{d.ramayana.title}</Link> / <Link href={`/${lang}/ramayana/${k.slug}`}>{nameIn(k, lang)}</Link> / {d.ramayana.canto} {c.n}</p>
      <header className="page-top" style={{ borderBottom: "1px solid #0e0e0e" }}>
        <span className="label">RAM {k.book}.{c.n}</span>
        <h1>{c.title}</h1>
      </header>
      {lang !== "en" && !c[lang] && (
        <p className="notice" style={{ marginTop: 20 }}>
          {d.gita.noTranslation}
          {lang === "bn" && krittibas(k.slug) && <> <Link href={`/${lang}/ramayana/${k.slug}?view=krittibas`}>{d.misc.krittibas} →</Link></>}
        </p>
      )}
      <VerseFlow lang={lang !== "en" && c[lang] ? lang : "en"} text={(lang !== "en" && c[lang]) || c.text} />
      <div style={{ padding: "8px 0 4px" }}>
        <InlineShree key={`${k.book}.${c.n}`} lang={lang} label={d.misc.explain} refs={[`RAM ${k.book}.${c.n}`]}
          question={d.misc.explainCanto.replace("{ref}", `${k.book}.${c.n}`).replace("{title}", c.title)} />
      </div>
      <div className="pager">
        {prev ? <Link className="btn" href={`/${lang}/ramayana/${k.slug}/${prev.n}`}>← {prev.n}. {prev.title}</Link> : <span />}
        {next ? <Link className="btn solid" href={`/${lang}/ramayana/${k.slug}/${next.n}`}>{next.n}. {next.title} →</Link> : <span />}
      </div>
      <p className="mono muted">{d.ramayana.credit}</p>
    </div>
  );
}
