import type { Metadata } from "next";
import { isLang, type Lang } from "@/lib/i18n";
import { vt } from "@/lib/i18n-vidhi";
import { CATS, REGION, VIDHIS } from "@/lib/vidhi";
import { L } from "@/lib/vidhi/types";
import { nextDates, vidhiViewer } from "@/lib/vidhi/server";
import { dayLabel } from "@/lib/date-label";
import VidhiArt from "@/components/icons/VidhiArt";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import VidhiBrowser, { type Card } from "@/components/vidhi/VidhiBrowser";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/vidhi"][lang];
  return pageMeta(lang, "/vidhi", { title: c.title, description: c.desc, image: c.image });
}

const firstSentence = (s: string) => (s.match(/^.+?[.।?!](\s|$)/)?.[0] ?? s).trim();

export default async function VidhiList(props: { params: Promise<{ lang: string }> }) {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const t = vt(lang);
  const { city } = await vidhiViewer();
  const dates = await nextDates(city);
  const cards: Card[] = VIDHIS.map((v) => ({
    slug: v.slug, cat: v.cat, art: v.art, mins: v.mins,
    name: L(v.name, lang), blurb: firstSentence(L(v.about, lang)), region: L(REGION[v.region], lang),
    next: dates[v.slug] ? dayLabel(dates[v.slug], lang) : undefined,
    words: [...v.name, ...(v.deity ?? []), v.slug].join(" ").toLowerCase(),
  }));
  const cats = CATS.map((c) => ({ id: c.id, icon: c.icon, name: L(c.name, lang), blurb: L(c.blurb, lang) }));
  return (
    <div className="wrap vidhi-page" style={{ paddingBottom: 56 }}>
      <VidhiArt main="thali" left="kalash" right="diya" tone="gold" height={180} label={t.title} />
      <header className="page-top">
        <span className="label">{VIDHIS.length} · {t.all}</span>
        <h1>{t.title}</h1>
        <p>{t.sub}</p>
      </header>
      <VidhiBrowser lang={lang} cards={cards} cats={cats} t={{ all: t.all, search: t.search, noMatch: t.noMatch, next: t.next, mins: t.mins }} />
    </div>
  );
}
