import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-path";
import { PATH_IDS, pathText, SECTION_LABELS } from "@/lib/path-texts";
import { anyVrat } from "@/lib/vrats-all";
import PathReader from "@/components/path/PathReader";
import { PlayButton } from "@/components/BhajanPlayer";
import { pageMeta } from "@/lib/site";
import { SHOW } from "@/lib/switches";
// Static: built once, served from the CDN.
export function generateStaticParams() {
  return PATH_IDS.map((id) => ({ id }));
}
export const dynamicParams = false;

export async function generateMetadata(props: { params: Promise<{ lang: string; id: string }> }): Promise<Metadata> {
  const params = await props.params;
  const t = pathText(params.id);
  if (!t) return {};
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  return pageMeta(lang, `/path/${params.id}`, {
    title: lang === "en" ? `${t.title.en} lyrics — ${t.title.hi} in Hindi, Bengali and English letters` : lang === "hi" ? `${t.title.hi} — सम्पूर्ण पाठ (लिरिक्स)` : `${t.title.bn ?? t.title.hi} — সম্পূর্ণ পাঠ বাংলা হরফে`,
    description: lang === "en" ? `${t.title.en}${t.by ? ` (${t.by.en})` : ""}: the full ${t.kind} in its original words, in Devanagari, Bengali and English letters.` : lang === "hi" ? `${t.title.hi}: मूल शब्दों में पूरा पाठ — देवनागरी, बांग्ला और रोमन लिपि में।` : `${t.title.bn ?? t.title.hi}: মূল শব্দে সম্পূর্ণ পাঠ — বাংলা, দেবনাগরী ও রোমান হরফে।`,
    type: "article",
  });
}

export default async function PathPage(props: { params: Promise<{ lang: string; id: string }> }) {
  const params = await props.params;
  const t = pathText(params.id);
  if (!t || t.href) notFound();
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = pt(lang);
  const labels = Object.fromEntries(Object.entries(SECTION_LABELS).map(([k, v]) => [k, v[lang]]));
  const vrats = t.related.map((v) => anyVrat(v)).filter((v): v is NonNullable<typeof v> => !!v);
  return (
    <div className="wrap path-page" style={{ paddingBottom: 56 }}>
      <p className="crumbs"><Link href={`/${lang}/path`}>{s.back}</Link> / {t.title[lang]}</p>
      <header className="page-top">
        <span className="label">{t.kind === "chalisa" ? s.chalisa : t.kind === "aarti" ? s.aarti : s.stotra}{t.by ? ` · ${t.by[lang]}` : ""} · {t.lang === "sa" ? s.sa : s.hi}</span>
        <h1 lang={lang === "en" ? "en" : lang}>{t.title[lang]}</h1>
        {lang !== "hi" && <p className="path-orig" lang="hi">{t.title.hi}</p>}
      </header>
      {SHOW.youtube && t.youtube && (
        <div className="path-play-row">
          <PlayButton source={{ id: `path-${t.id}`, videos: [t.youtube] }} label={t.title[lang]} text={s.listen} />
          <span className="muted">{s.playerNote}</span>
        </div>
      )}
      <PathReader lang={lang} sections={t.sections} labels={labels} sanskrit={t.lang === "sa"} ui={{ script: s.script, size: s.size }} />
      {vrats.length > 0 && (
        <p className="path-vrats"><span className="label">{s.forVrat}</span>{" "}
          {vrats.map((v, i) => <span key={v.slug}>{i > 0 && " · "}<Link href={`/${lang}/vrat/${v.slug}`}>{v.name[lang]}</Link></span>)}
        </p>
      )}
      <p className="vd-note">{s.verified}</p>
    </div>
  );
}
