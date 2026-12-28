import type { Metadata } from "next";
import Link from "next/link";
import PuranaBrowser from "@/components/katha/PuranaBrowser";
import { isLang, num, type Lang } from "@/lib/i18n";
import { kt } from "@/lib/i18n-katha";
import { pt } from "@/lib/i18n-puranas";
import { listStories, t3 } from "@/lib/katha";
import { PURANAS, PURANA_THEMES, storyNote } from "@/lib/puranas";
import { pageMeta } from "@/lib/site";

export const revalidate = 3600;
type P = { params: Promise<{ lang: string }> };

export async function generateMetadata(props: P): Promise<Metadata> {
  const { lang: l } = await props.params;
  const lang = (isLang(l) ? l : "en") as Lang;
  const d = pt(lang);
  return pageMeta(lang, "/katha/puranas", { title: d.metaTitle, description: d.metaDesc });
}

export default async function PuranasPage(props: P) {
  const { lang: l } = await props.params;
  const lang = (isLang(l) ? l : "en") as Lang;
  const d = pt(lang);
  const by = new Map((await listStories()).map((s) => [s.slug, s]));
  const themes = PURANA_THEMES.map((t) => ({
    id: t.id, name: t3(t.name, lang),
    stories: t.stories.flatMap((slug) => { const s = by.get(slug); return s ? [{ slug, title: t3(s.title, lang), lesson: t3(storyNote(slug)?.lesson, lang) || t3(s.summary, lang), thumb: s.cover?.thumb ?? "" }] : []; }),
  })).filter((t) => t.stories.length);
  return (
    <div className="wrap" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="label"><Link href={`/${lang}/katha`}>← {kt(lang).back}</Link></span>
        {lang === "en" && <span className="deva-title" lang="hi">{d.deva}</span>}
        <h1>{d.title}</h1>
        <p>{d.sub}</p>
      </header>
      <PuranaBrowser base={`/${lang}/katha`} labels={d.f} filterLabel={d.filter} lessonH={d.lessonH} themes={themes}
        cards={PURANAS.map((p) => ({ id: p.id, n: num(p.n, lang), name: t3(p.name, lang), short: t3(p.short, lang), tags: p.tags }))} />
      <p className="muted pu-note">{d.note}</p>
    </div>
  );
}
