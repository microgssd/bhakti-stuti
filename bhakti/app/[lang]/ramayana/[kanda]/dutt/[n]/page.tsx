import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PracticeBar from "@/components/practice/PracticeBar";
import InlineShree from "@/components/InlineShree";
import EditionBar from "@/components/ramayana/EditionBar";
import ChapterImage from "@/components/ramayana/ChapterImage";
import { dutt, duttImage, editionCounts, kanda, nameIn, sargaMatchesCanto } from "@/lib/content";
import { ramT } from "@/lib/i18n-ramayana";
import { isLang, num, t, type Lang } from "@/lib/i18n";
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
  const k = kanda(params.kanda);
  const s = dutt(params.kanda)?.sections.find((x) => x.n === Number(params.n));
  if (!k || !s) return { title: "Ramayana" };
  return pageMeta(lang, `/ramayana/${k.slug}/dutt/${s.n}`, { title: `Ramayana · ${k.en} · ${s.title} (Dutt)`, description: s.paras[0] ? clip(s.paras[0], 158) : s.title, image: "/og/ramayana.jpg", type: "article" });
}

/** One section of Manmatha Nath Dutt's English prose Ramayana, with its painting and links to the other editions. */
export default async function DuttSectionPage(props: { params: Promise<{ lang: string; kanda: string; n: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const k = kanda(params.kanda);
  const du = k && dutt(k.slug);
  const idx = du ? du.sections.findIndex((x) => x.n === Number(params.n)) : -1;
  if (!k || !du || idx < 0) notFound();
  const d = t(lang), r = ramT(lang);
  const s = du.sections[idx];
  const prev = du.sections[idx - 1], next = du.sections[idx + 1];
  const base = `/${lang}/ramayana/${k.slug}`;
  const counts = editionCounts(k.slug);
  const first = s.sargas[0];
  const griffith = first && sargaMatchesCanto(k.slug) && k.cantos.some((c) => c.n === first && c.title !== "Missing Canto");
  const links = {
    dutt: `${base}?ed=dutt`,
    ...(counts.en ? { en: griffith ? `${base}/${first}` : `${base}?ed=en` } : {}),
    ...(counts.sa ? { sa: first ? `${base}/sarga/${first}` : `${base}?ed=sa` } : {}),
    ...(counts.manas ? { manas: `${base}?ed=manas` } : {}),
    ...(counts.kb ? { kb: `${base}?ed=kb` } : {}),
  };
  const img = duttImage(k.slug, s);
  const ref = `DUTT ${k.book}.${s.n}`;
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/ramayana?ed=dutt`}>{r.title}</Link> / <Link href={`${base}?ed=dutt`}>{nameIn(k, lang)}</Link> / {r.duttSection} {num(s.n, lang)}</p>
      <header className="page-top ram-head" style={{ borderBottom: "1px solid var(--rule)" }}>
        <div>
          <span className="label">
            Dutt · {nameIn(k, lang)} · {r.duttSection} {num(s.n, lang)}
            {s.sargas.length > 0 && <> · {r.sargaOf} {s.sargas.map((x, i) => <span key={x}>{i ? ", " : ""}<Link href={`${base}/sarga/${x}`}>{num(x, lang)}</Link></span>)}</>}
          </span>
          <h1>{s.title}</h1>
        </div>
        <ChapterImage img={img} alt={s.title} variant="figure" />
      </header>
      <EditionBar lang={lang} current="dutt" links={links} />
      {s.sargas.length === 0 && <p className="notice" style={{ marginTop: 16 }}>{r.duttExtra}</p>}
      {lang !== "en" && <p className="notice" style={{ marginTop: 16 }}>{d.gita.noTranslation}</p>}
      <PracticeBar lang={lang} read={`dutt:${k.slug}:${s.n}`} save={`dutt:${k.slug}:${s.n}`} listen={{ selector: ".dutt-text", voice: "en-IN" }} />
      <div className="dutt-text prose" lang="en">
        {s.paras.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div style={{ padding: "8px 0 4px" }}>
        <InlineShree key={`dutt-${k.slug}-${s.n}`} lang={lang} label={d.misc.explain} refs={[ref]}
          question={d.misc.explainCanto.replace("{ref}", `${k.book}.${first ?? s.n}`).replace("{title}", s.title)} />
      </div>
      <div className="pager">
        {prev ? <Link className="btn" href={`${base}/dutt/${prev.n}`}>← {num(prev.n, lang)}. {prev.title}</Link> : <span />}
        {next ? <Link className="btn solid" href={`${base}/dutt/${next.n}`}>{num(next.n, lang)}. {next.title} →</Link> : <span />}
      </div>
      <p className="mono muted">{r.credits.dutt}</p>
    </div>
  );
}
