import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, num, type Lang } from "@/lib/i18n";
import { fillK, kt } from "@/lib/i18n-katha";
import { coverOf, getStory, listStories, pageImageUrl, t3 } from "@/lib/katha";
import { pt } from "@/lib/i18n-puranas";
import { getPurana, storyNote } from "@/lib/puranas";
import StoryReader from "@/components/katha/StoryReader";
import { pageMeta } from "@/lib/site";

export const revalidate = 3600;

export async function generateMetadata(props: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const s = await getStory(params.slug);
  if (!s) return { title: "Story" };
  const img = coverOf(s.slug, s.pages)?.src;
  const meta = pageMeta(lang, `/katha/${s.slug}`, { title: `${t3(s.title, lang)} — ${lang === "en" ? "a story for children" : lang === "hi" ? "बच्चों की कहानी" : "ছোটদের গল্প"}`, description: t3(s.summary, lang), type: "article" });
  if (img && meta.openGraph) meta.openGraph.images = [{ url: img, width: 1200, height: 700 }];
  return meta;
}

export default async function StoryPage(props: { params: Promise<{ lang: string; slug: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = kt(lang);
  const s = await getStory(params.slug);
  if (!s) notFound();
  const title = t3(s.title, lang);
  const note = storyNote(s.slug), purana = note && getPurana(note.purana);
  const pages = s.pages.map((p, k) => ({ text: t3(p, lang), img: pageImageUrl(s.slug, p, k) }));
  const others = (await listStories()).filter((x) => x.slug !== s.slug);
  const more = [...others.filter((x) => x.grp === s.grp), ...others.filter((x) => x.grp !== s.grp)].slice(0, 4);
  return (
    <div className="wrap katha-story" style={{ paddingBottom: 56 }}>
      <header className="page-top kr-head">
        <span className="label"><Link href={`/${lang}/katha`}>← {d.back}</Link> · {d.groups[s.grp]}</span>
        <h1>{title}</h1>
        <p className="muted" style={{ margin: 0 }}>{fillK(d.min, { n: num(s.minutes, lang) })} · {fillK(d.ages, { n: num(s.age, lang) })}</p>
      </header>
      <StoryReader lang={lang} title={title} pages={pages} lesson={t3(s.lesson, lang)} />
      {note && purana && (
        <aside className="pu-from">
          <p><b>{pt(lang).tryIt}</b> {t3(note.try, lang)}</p>
          <Link href={`/${lang}/katha/puranas/${purana.id}`}>{fillK(pt(lang).from, { p: t3(purana.name, lang) })} →</Link>
        </aside>
      )}
      <p className="muted kr-source">{d.storyFrom}</p>
      {more.length > 0 && (
        <section className="pk-section kr-more" aria-labelledby="more-h">
          <h2 id="more-h" className="pk-h">{d.more}</h2>
          <div className="kt-grid">
            {more.map((x) => (
              <Link key={x.slug} href={`/${lang}/katha/${x.slug}`} className="kt-card">
                {x.cover ? <img src={x.cover.thumb} alt="" width={336} height={196} loading="lazy" /> : <div className="kt-noimg" aria-hidden="true">ॐ</div>}
                <div className="kt-body"><b>{t3(x.title, lang)}</b><span className="mono muted">{fillK(d.min, { n: num(x.minutes, lang) })}</span></div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
