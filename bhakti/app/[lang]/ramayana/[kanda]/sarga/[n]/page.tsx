import Link from "next/link";
import PracticeBar from "@/components/practice/PracticeBar";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import InlineShree from "@/components/InlineShree";
import EditionBar from "@/components/ramayana/EditionBar";
import ChapterImage from "@/components/ramayana/ChapterImage";
import { editionCounts, kanda, nameIn, ramayanaImage, sargaMatchesCanto, valmikiSa, duttSectionForSarga } from "@/lib/content";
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
  const k = kanda(params.kanda);
  const sg = k && valmikiSa(k.slug)?.sargas.find((x) => x.n === Number(params.n));
  if (!k || !sg) return { title: "Ramayana" };
  return pageMeta(lang, `/ramayana/${k.slug}/sarga/${sg.n}`, {
    title: lang === "en" ? `Valmiki Ramayana · ${k.en} · Sarga ${sg.n} (Sanskrit)` : lang === "hi" ? `वाल्मीकि रामायण · ${nameIn(k, lang)} · सर्ग ${sg.n} (संस्कृत)` : `বাল্মীকি রামায়ণ · ${nameIn(k, lang)} · সর্গ ${String(sg.n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[+d])} (সংস্কৃত)`,
    description: clip(sg.verses.slice(0, 2).map((v) => v.sa).join(" "), 158), image: "/og/ramayana.jpg", type: "article",
  });
}

export default async function SargaPage(props: { params: Promise<{ lang: string; kanda: string; n: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const k = kanda(params.kanda);
  const sa = k && valmikiSa(k.slug);
  const idx = sa ? sa.sargas.findIndex((s) => s.n === Number(params.n)) : -1;
  if (!k || !sa || idx < 0) notFound();
  const r = ramT(lang);
  const s = sa.sargas[idx];
  const prev = sa.sargas[idx - 1], next = sa.sargas[idx + 1];
  const base = `/${lang}/ramayana/${k.slug}`;
  const counts = editionCounts(k.slug);
  const griffith = sargaMatchesCanto(k.slug) && k.cantos.some((c) => c.n === s.n);
  const duttN = duttSectionForSarga(k.slug, s.n)?.n;
  const links = {
    sa: `${base}?ed=sa`,
    ...(counts.en ? { en: griffith ? `${base}/${s.n}` : `${base}?ed=en` } : {}),
    ...(counts.dutt ? { dutt: duttN ? `${base}/dutt/${duttN}` : `${base}?ed=dutt` } : {}),
    ...(counts.manas ? { manas: `${base}?ed=manas` } : {}),
    ...(counts.kb ? { kb: `${base}?ed=kb` } : {}),
  };
  const kName = nameIn(k, lang);
  const img = ramayanaImage(k.slug, s.n, "sa");
  const griffithTitle = griffith ? k.cantos.find((c) => c.n === s.n)?.title : undefined;
  return (
    <div className="wrap">
      <p className="crumbs"><Link href={`/${lang}/ramayana?ed=sa`}>{r.title}</Link> / <Link href={`${base}?ed=sa`}>{kName}</Link> / {r.sarga} {num(s.n, lang)}</p>
      <header className="page-top ram-head" style={{ borderBottom: "1px solid var(--rule)" }}>
        <div>
          <span className="label">{k.sa} · {r.sarga} {num(s.n, lang)} · {num(s.verses.length, lang)} {r.shlokas}</span>
          <h1 lang="sa">{k.sa} — {num(s.n, "hi")}</h1>
        </div>
        {img && <ChapterImage img={img} alt={griffithTitle ?? img.title} variant="figure" />}
      </header>
      <EditionBar lang={lang} current="sa" links={links} />
      <PracticeBar lang={lang} read={`sa:${k.slug}:${s.n}`} save={`sa:${k.slug}:${s.n}`} listen={{ selector: ".sarga-verses", voice: "hi-IN" }} />
      <ol className="sarga-verses">
        {s.verses.map((v) => (
          <li key={v.n} id={`s${v.n}`}>
            <span className="ref">{num(k.book, lang)}.{num(s.n, lang)}.{num(v.n, lang)}</span>
            <p className="sanskrit" lang="sa">{v.sa}</p>
          </li>
        ))}
      </ol>
      <div style={{ padding: "12px 0 4px" }}>
        <InlineShree key={`val-${k.book}.${s.n}`} lang={lang} label={t(lang).misc.explain} refs={[`VAL ${k.book}.${s.n}`]}
          question={r.explainSarga.replace("{kanda}", kName).replace("{n}", String(s.n))} />
      </div>
      <div className="pager">
        {prev ? <Link className="btn" href={`${base}/sarga/${prev.n}`}>← {r.sarga} {num(prev.n, lang)}</Link> : <span />}
        {next ? <Link className="btn solid" href={`${base}/sarga/${next.n}`}>{r.sarga} {num(next.n, lang)} →</Link> : <span />}
      </div>
      <p className="mono muted">{r.credits.sa}</p>
    </div>
  );
}
