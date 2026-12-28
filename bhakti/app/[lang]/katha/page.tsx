import type { Metadata } from "next";
import Link from "next/link";
import { isLang, num, type Lang } from "@/lib/i18n";
import { fillK, kt } from "@/lib/i18n-katha";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { pt } from "@/lib/i18n-puranas";
import { KATHA_GROUPS, listStories, t3 } from "@/lib/katha";

export const revalidate = 3600;
export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/katha"][lang];
  return pageMeta(lang, "/katha", { title: c.title, description: c.desc, image: c.image });
}

export default async function KathaPage(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = kt(lang);
  const stories = await listStories();
  return (
    <div className="wrap katha" style={{ paddingBottom: 56 }}>
      <header className="page-top">
        <span className="deva-title" lang={lang === "bn" ? "bn" : "hi"}>{d.deva}</span>
        <h1>{d.title}</h1>
        <p style={{ maxWidth: 720 }}>{d.sub}</p>
      </header>
      <Link href={`/${lang}/katha/puranas`} className="pu-banner"><span className="pu-n" aria-hidden="true">{num(18, lang)}</span><span><b>{pt(lang).title}</b><small>{pt(lang).tease}</small></span><span aria-hidden="true">→</span></Link>
      {stories.length === 0 ? <p className="notice">{d.empty}</p> : (
        <>
          <nav className="kt-chips" aria-label={d.title}>
            {KATHA_GROUPS.filter((g) => stories.some((s) => s.grp === g)).map((g) => <a key={g} href={`#${g}`} className="kt-chip">{d.groups[g]}</a>)}
          </nav>
          {KATHA_GROUPS.map((g) => {
            const list = stories.filter((s) => s.grp === g);
            if (!list.length) return null;
            return (
              <section key={g} id={g} className="kt-group" aria-labelledby={`h-${g}`}>
                <h2 id={`h-${g}`} className="pk-h">{d.groups[g]}</h2>
                <div className="kt-grid">
                  {list.map((s) => (
                    <Link key={s.slug} href={`/${lang}/katha/${s.slug}`} className="kt-card">
                      {s.cover ? <img src={s.cover.thumb} alt="" width={336} height={196} loading="lazy" /> : <div className="kt-noimg" aria-hidden="true">ॐ</div>}
                      <div className="kt-body">
                        <b>{t3(s.title, lang)}</b>
                        <p>{t3(s.summary, lang)}</p>
                        <span className="mono muted">{fillK(d.min, { n: num(s.minutes, lang) })} · {fillK(d.ages, { n: num(s.age, lang) })}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
