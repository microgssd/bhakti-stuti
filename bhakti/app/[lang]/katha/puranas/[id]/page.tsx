import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLang, num, type Lang } from "@/lib/i18n";
import { fillK, kt } from "@/lib/i18n-katha";
import { pt } from "@/lib/i18n-puranas";
import { listStories, t3 } from "@/lib/katha";
import { getPurana, PURANAS, storyNote } from "@/lib/puranas";
import { pageMeta } from "@/lib/site";

export const revalidate = 3600;
type P = { params: Promise<{ lang: string; id: string }> };

export async function generateMetadata(props: P): Promise<Metadata> {
  const { lang: l, id } = await props.params;
  const lang = (isLang(l) ? l : "en") as Lang;
  const p = getPurana(id);
  if (!p) return { title: "Purana" };
  return pageMeta(lang, `/katha/puranas/${id}`, { title: `${t3(p.name, lang)}: ${t3(p.short, lang)}`, description: t3(p.intro, lang), type: "article" });
}

export default async function PuranaPage(props: P) {
  const { lang: l, id } = await props.params;
  const lang = (isLang(l) ? l : "en") as Lang;
  const p = getPurana(id);
  if (!p) notFound();
  const d = pt(lang), k = kt(lang);
  const by = new Map((await listStories()).map((s) => [s.slug, s]));
  const pick = (slugs: string[]) => slugs.flatMap((s) => by.get(s) ?? []);
  const own = pick(p.stories), older = pick(p.older);
  const i = PURANAS.indexOf(p), prev = PURANAS[i - 1], next = PURANAS[i + 1];
  const others = (["hi", "bn", "en"] as Lang[]).filter((x) => x !== lang);
  return (
    <div className="wrap pu-page" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="label"><Link href={`/${lang}/katha/puranas`}>← {d.back}</Link></span>
        <h1>{t3(p.name, lang)}</h1>
        <p className="pu-alt">{others.map((x) => <span key={x} lang={x}>{p.name[x]}</span>)}</p>
        <p className="pu-short">{t3(p.short, lang)}</p>
      </header>
      <section className="pk-section" aria-labelledby="pu-a">
        <h2 id="pu-a" className="pk-h">{d.about}</h2>
        <p className="pu-intro">{t3(p.intro, lang)}</p>
        <p className="muted">{fillK(d.verses, { n: num(p.verses.toLocaleString("en-IN"), lang) })}</p>
      </section>
      <section className="pk-section" aria-labelledby="pu-e">
        <h2 id="pu-e" className="pk-h">{d.events}</h2>
        <ol className="pu-events">{p.events.map((e, n) => <li key={n}><span>{num(t3(e.at, lang), lang)}</span><b>{t3(e.t, lang)}</b></li>)}</ol>
        <p className="muted pu-note">{d.eventsNote}</p>
      </section>
      {own.length > 0 && (
        <section className="pk-section" aria-labelledby="pu-s">
          <h2 id="pu-s" className="pk-h">{d.stories}</h2>
          <div className="pu-stories">
            {own.map((s) => {
              const note = storyNote(s.slug);
              return (
                <article key={s.slug} className="pu-story">
                  {s.cover && <Link href={`/${lang}/katha/${s.slug}`} tabIndex={-1} aria-hidden="true"><img src={s.cover.thumb} alt="" width={672} height={392} loading="lazy" /></Link>}
                  <div>
                    <h3><Link href={`/${lang}/katha/${s.slug}`}>{t3(s.title, lang)}</Link></h3>
                    <p>{t3(s.summary, lang)}</p>
                    {note && <><p className="pu-l"><b>{d.lesson}</b> {t3(note.lesson, lang)}</p><p className="pu-l"><b>{d.tryIt}</b> {t3(note.try, lang)}</p></>}
                    <Link href={`/${lang}/katha/${s.slug}`} className="btn solid">{d.readStory} · {fillK(k.min, { n: num(s.minutes, lang) })}</Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
      {older.length > 0 && (
        <section className="pk-section" aria-labelledby="pu-o">
          <h2 id="pu-o" className="pk-h">{d.older}</h2>
          <div className="kt-grid">
            {older.map((s) => (
              <Link key={s.slug} href={`/${lang}/katha/${s.slug}`} className="kt-card">
                {s.cover ? <img src={s.cover.thumb} alt="" width={336} height={196} loading="lazy" /> : <div className="kt-noimg" aria-hidden="true">ॐ</div>}
                <div className="kt-body"><b>{t3(s.title, lang)}</b><p>{t3(s.summary, lang)}</p></div>
              </Link>
            ))}
          </div>
        </section>
      )}
      <nav className="pu-nav" aria-label={d.back}>
        {prev ? <Link href={`/${lang}/katha/puranas/${prev.id}`}><small>← {d.prev}</small><b>{t3(prev.name, lang)}</b></Link> : <span />}
        {next ? <Link href={`/${lang}/katha/puranas/${next.id}`}><small>{d.next} →</small><b>{t3(next.name, lang)}</b></Link> : <span />}
      </nav>
      <p className="muted pu-note">{d.own}</p>
    </div>
  );
}
