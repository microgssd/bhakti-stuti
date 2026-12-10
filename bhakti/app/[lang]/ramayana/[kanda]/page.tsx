import Link from "next/link";
import PracticeBar from "@/components/practice/PracticeBar";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { defaultEdition, editionCounts, isRamEdition, kanda, krittibas, manas, nameIn, ramayanaImage, sargaMatchesCanto, valmikiSa, RAM_EDITIONS, type RamEdition } from "@/lib/content";
import ChapterImage from "@/components/ramayana/ChapterImage";
import KrittibasText from "@/components/ramayana/KrittibasText";
import EditionBar from "@/components/ramayana/EditionBar";
import { isLang, num, t, type Lang } from "@/lib/i18n";
import { ramT } from "@/lib/i18n-ramayana";

export function generateMetadata({ params }: { params: { kanda: string } }): Metadata {
  const k = kanda(params.kanda);
  return { title: k ? `Ramayana · ${k.en}` : "Ramayana" };
}

const firstLine = (s: string, max = 90) => { const l = s.split("\n")[0].trim(); return l.length > max ? `${l.slice(0, max)}…` : l; };

export default function KandaPage({ params, searchParams }: { params: { lang: string; kanda: string }; searchParams: { ed?: string; view?: string; s?: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const k = kanda(params.kanda);
  if (!k) notFound();
  const d = t(lang);
  const r = ramT(lang);
  const counts = editionCounts(k.slug);
  // Old links used ?view=sanskrit / ?view=krittibas.
  const asked = searchParams.ed ?? (searchParams.view === "sanskrit" ? "sa" : searchParams.view === "krittibas" ? "kb" : undefined);
  const fallback = defaultEdition(lang);
  const ed: RamEdition = isRamEdition(asked) && counts[asked] ? asked : counts[fallback] ? fallback : (RAM_EDITIONS.find((e) => counts[e]) ?? "en");
  const links = Object.fromEntries(RAM_EDITIONS.filter((e) => counts[e]).map((e) => [e, `/${lang}/ramayana/${k.slug}?ed=${e}`]));
  const base = `/${lang}/ramayana/${k.slug}`;

  const sa = ed === "sa" ? valmikiSa(k.slug) : undefined;
  const mn = ed === "manas" ? manas(k.slug) : undefined;
  const kb = ed === "kb" ? krittibas(k.slug) : undefined;
  const kbSec = kb && searchParams.s ? kb.sections.find((x) => x.n === Number(searchParams.s)) : undefined;
  const missing = new Set(k.missingCantos);
  const hasImages = Boolean(ramayanaImage(k.slug, 1));
  const saImages = hasImages && sargaMatchesCanto(k.slug);
  const allNums = [...k.cantos.map((c) => c.n), ...k.missingCantos].sort((a, b) => a - b);

  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/ramayana?ed=${ed}`}>{r.title}</Link> / {mn?.title ?? nameIn(k, lang)}</p>
      <header className="page-top">
        <span className="deva-title" lang="sa">{k.sa}</span>
        <h1 lang={mn ? "hi" : undefined}>{mn?.title ?? nameIn(k, lang)}</h1>
      </header>
      <EditionBar lang={lang} current={ed} links={links} />

      {ed === "en" && (
        k.cantos.length === 0 ? <p className="notice" style={{ marginTop: 24 }}>{d.ramayana.unavailable}</p> : (
          <ol className={`toc ${hasImages ? "with-thumbs" : ""}`} style={{ padding: "24px 0" }}>
            {allNums.map((n) => {
              const c = k.cantos.find((x) => x.n === n);
              const img = ramayanaImage(k.slug, n);
              return (
                <li key={n}>
                  {c && !missing.has(n) ? (
                    <Link href={`${base}/${n}`}><span className="n">{num(n, lang)}</span>{hasImages && (img ? <ChapterImage img={img} alt="" variant="thumb" /> : <span className="ram-thumb" aria-hidden="true" />)}<span>{c.title}</span></Link>
                  ) : (
                    <span><span className="n">{num(n, lang)}</span><span>{d.ramayana.missing}</span></span>
                  )}
                </li>
              );
            })}
          </ol>
        )
      )}

      {sa && (
        <ol className={`toc ${saImages ? "with-thumbs" : ""}`} style={{ padding: "24px 0" }}>
          {sa.sargas.map((s) => {
            const img = saImages ? ramayanaImage(k.slug, s.n) : undefined;
            return (
            <li key={s.n}>
              <Link href={`${base}/sarga/${s.n}`}>
                <span className="n">{num(s.n, lang)}</span>
                {saImages && (img ? <ChapterImage img={img} alt="" variant="thumb" /> : <span className="ram-thumb" aria-hidden="true" />)}
                <span><span lang="sa" className="sanskrit" style={{ fontSize: 17 }}>{firstLine(s.verses[0]?.sa ?? "")}</span><br /><small className="mono muted">{num(s.verses.length, lang)} {r.shlokas}</small></span>
              </Link>
            </li>
            );
          })}
        </ol>
      )}

      {mn && (
        <ol className="toc" style={{ padding: "24px 0" }}>
          {mn.sections.map((s) => (
            <li key={s.n}>
              <Link href={`${base}/manas/${s.n}`}>
                <span className="n">{num(s.n, lang)}</span>
                <span lang="hi">{firstLine(s.blocks[0]?.lines[0] ?? "", 70)}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}

      {kb && <p className="notice" style={{ marginTop: 20 }}>{r.kbOcr}</p>}
      {kb && (kbSec ? (
        <>
          <header style={{ padding: "20px 0 0" }}>
            <span className="label">{kb.title} · {d.misc.section} {num(kbSec.n, lang)}</span>
            {kbSec.title && <h2 lang="bn" style={{ margin: "6px 0 0", fontSize: 28 }}>{kbSec.title}</h2>}
          </header>
          <PracticeBar lang={lang} read={`kb:${k.slug}:${kbSec.n}`} save={`kb:${k.slug}:${kbSec.n}`} listen={{ selector: ".kb-verse", voice: "bn-IN" }} />
          <KrittibasText text={kbSec.text} />
          <div className="pager">
            {kbSec.n > 1 ? <Link className="btn" href={`${base}?ed=kb&s=${kbSec.n - 1}`}>←</Link> : <span />}
            <Link className="mono" href={`${base}?ed=kb`}>{num(kbSec.n, lang)} / {num(kb.sections.length, lang)}</Link>
            {kbSec.n < kb.sections.length ? <Link className="btn solid" href={`${base}?ed=kb&s=${kbSec.n + 1}`}>→</Link> : <span />}
          </div>
        </>
      ) : (
        <ol className="toc" style={{ padding: "24px 0" }} lang="bn">
          {kb.sections.map((x) => (
            <li key={x.n}>
              <Link href={`${base}?ed=kb&s=${x.n}`}><span className="n">{num(x.n, lang)}</span><span>{x.title || x.text.split("\n")[0]}</span></Link>
            </li>
          ))}
        </ol>
      ))}

      <p className="mono muted">{r.credits[ed]}</p>
    </div>
  );
}
