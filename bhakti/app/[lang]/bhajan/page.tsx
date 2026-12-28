import type { Metadata } from "next";
import { PlayButton } from "@/components/BhajanPlayer";
import { istWeekday, playlists, playlistUrl } from "@/lib/content";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { isLang, t, type Lang } from "@/lib/i18n";
import { SHOW } from "@/lib/switches";
import BhajanInApp, { BHAJAN_APP } from "@/components/BhajanInApp";
export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!SHOW.youtube) return { title: BHAJAN_APP[lang].title, robots: { index: false, follow: true } };
  const c = SEO["/bhajan"][lang];
  return pageMeta(lang, "/bhajan", { title: c.title, description: c.desc, image: c.image });
}
export const revalidate = 3600;

export default async function BhajanPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  if (!SHOW.youtube) return <div className="wrap" style={{ paddingTop: 34, paddingBottom: 56 }}><BhajanInApp lang={lang} page /></div>; // switched off in lib/switches.ts
  const d = t(lang).bhajan;
  const weekday = istWeekday();
  const list = [...playlists()].sort((a, b) => Number(b.days.includes(weekday)) - Number(a.days.includes(weekday)));
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="deva-title" lang="hi">भजन · কীর্তন</span>
        <h1>{d.title}</h1>
        <p>{d.sub}</p>
      </header>
      <div className="playlists">
        {list.map((p) => {
          const today = p.days.includes(weekday);
          return (
            <article key={p.slug} className={`playlist ${today ? "today" : ""}`}>
              <div className="art">
                <span className="mono" style={{ textTransform: "uppercase" }}>{today ? d.todayFor : p.channel}</span>
                <span className="deva">{p.deva}</span>
              </div>
              <div className="body">
                <h3>{p.title[lang]}</h3>
                <p style={{ margin: 0 }}>{p.desc[lang]}</p>
                <span className="mono muted">{p.channel}</span>
                <div className="actions">
                  <PlayButton source={{ id: p.slug, videos: p.videos, list: p.list }} label={p.title[lang]} text={d.play} />
                  <a className="mono" style={{ textDecoration: "underline" }} href={playlistUrl(p)} target="_blank" rel="noopener">{d.open} ↗</a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mono muted">{d.note}</p>
    </div>
  );
}
