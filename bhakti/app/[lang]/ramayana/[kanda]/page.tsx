import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { kanda, krittibas, nameIn } from "@/lib/content";
import VerseFlow from "@/components/VerseFlow";
import { isLang, num, t, type Lang } from "@/lib/i18n";

const PAGE = 60;

export function generateMetadata({ params }: { params: { kanda: string } }): Metadata {
  const k = kanda(params.kanda);
  return { title: k ? `Ramayana · ${k.en}` : "Ramayana" };
}

export default function KandaPage({ params, searchParams }: { params: { lang: string; kanda: string }; searchParams: { view?: string; page?: string; s?: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const k = kanda(params.kanda);
  if (!k) notFound();
  const d = t(lang);
  const showSanskrit = searchParams.view === "sanskrit" && k.sanskrit.length > 0;
  const kb = krittibas(k.slug);
  const showKb = searchParams.view === "krittibas" && !!kb;
  const kbSec = showKb && searchParams.s ? kb!.sections.find((x) => x.n === Number(searchParams.s)) : undefined;
  const pages = Math.ceil(k.sanskrit.length / PAGE);
  const page = Math.min(Math.max(1, Number(searchParams.page) || 1), Math.max(pages, 1));
  const missing = new Set(k.missingCantos);
  const allNums = [...k.cantos.map((c) => c.n), ...k.missingCantos].sort((a, b) => a - b);
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/ramayana`}>{d.ramayana.title}</Link> / {nameIn(k, lang)}</p>
      <header className="page-top">
        <span className="deva-title" lang="sa">{k.sa}</span>
        <h1>{nameIn(k, lang)}</h1>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {kb && lang === "bn" && <Link className={`btn ${showKb ? "solid" : ""}`} href={`/${lang}/ramayana/${k.slug}?view=krittibas`}>{d.misc.krittibas} · {num(kb.sections.length, lang)}</Link>}
          <Link className={`btn ${showSanskrit || showKb ? "" : "solid"}`} href={`/${lang}/ramayana/${k.slug}`}>{d.misc.griffith} · {num(k.cantos.length, lang)} {d.ramayana.cantos}</Link>
          {k.sanskrit.length > 0 && <Link className={`btn ${showSanskrit ? "solid" : ""}`} href={`/${lang}/ramayana/${k.slug}?view=sanskrit`}>{d.ramayana.sanskrit} · {num(k.sanskrit.length, lang)}</Link>}
          {kb && lang !== "bn" && <Link className={`btn ${showKb ? "solid" : ""}`} href={`/${lang}/ramayana/${k.slug}?view=krittibas`}>{d.misc.krittibas} · {num(kb.sections.length, lang)}</Link>}
        </div>
      </header>
      {k.cantos.length === 0 && <p className="notice" style={{ marginTop: 24 }}>{d.ramayana.unavailable}</p>}
      {showKb && kbSec ? (
        <>
          <header style={{ padding: "20px 0 0" }}>
            <span className="label">{kb!.title} · {d.misc.section} {num(kbSec.n, lang)}</span>
            {kbSec.title && <h2 lang="bn" style={{ margin: "6px 0 0", fontSize: 28 }}>{kbSec.title}</h2>}
          </header>
          <VerseFlow lang="bn" text={kbSec.text} />
          <div className="pager">
            {kbSec.n > 1 ? <Link className="btn" href={`/${lang}/ramayana/${k.slug}?view=krittibas&s=${kbSec.n - 1}`}>←</Link> : <span />}
            <Link className="mono" href={`/${lang}/ramayana/${k.slug}?view=krittibas`}>{num(kbSec.n, lang)} / {num(kb!.sections.length, lang)}</Link>
            {kbSec.n < kb!.sections.length ? <Link className="btn solid" href={`/${lang}/ramayana/${k.slug}?view=krittibas&s=${kbSec.n + 1}`}>→</Link> : <span />}
          </div>
        </>
      ) : showKb ? (
        <ol className="toc" style={{ padding: "24px 0" }} lang="bn">
          {kb!.sections.map((x) => (
            <li key={x.n}>
              <Link href={`/${lang}/ramayana/${k.slug}?view=krittibas&s=${x.n}`}><span className="n">{num(x.n, lang)}</span><span>{x.title || x.text.split("\n")[0]}</span></Link>
            </li>
          ))}
        </ol>
      ) : showSanskrit ? (
        <>
          <ol className="verse-list" style={{ paddingTop: 16 }}>
            {k.sanskrit.slice((page - 1) * PAGE, page * PAGE).map((s) => (
              <li key={s.n} id={`v${s.n}`} style={{ display: "grid", gridTemplateColumns: "70px minmax(0,1fr)", gap: 16, padding: "14px 0", borderTop: "1px solid #0e0e0e" }}>
                <span className="ref">{s.n}</span>
                <span className="sanskrit" lang="sa" style={{ fontSize: 19 }}>{s.devanagari}</span>
              </li>
            ))}
          </ol>
          <div className="pager">
            {page > 1 ? <Link className="btn" href={`/${lang}/ramayana/${k.slug}?view=sanskrit&page=${page - 1}`}>←</Link> : <span />}
            <span className="mono">{page} / {pages}</span>
            {page < pages ? <Link className="btn solid" href={`/${lang}/ramayana/${k.slug}?view=sanskrit&page=${page + 1}`}>→</Link> : <span />}
          </div>
        </>
      ) : (
        <ol className="toc" style={{ padding: "24px 0" }}>
          {allNums.map((n) => {
            const c = k.cantos.find((x) => x.n === n);
            return (
              <li key={n}>
                {c && !missing.has(n) ? (
                  <Link href={`/${lang}/ramayana/${k.slug}/${n}`}><span className="n">{n}</span><span>{c.title}</span></Link>
                ) : (
                  <span><span className="n">{n}</span><span>{d.ramayana.missing}</span></span>
                )}
              </li>
            );
          })}
        </ol>
      )}
      <p className="mono muted">{showKb ? d.misc.krittibasCredit : d.ramayana.credit}</p>
    </div>
  );
}
