import type { Metadata } from "next";
import ShreeChat from "@/components/ShreeChat";
import { askOfDay } from "@/lib/ask-questions";
import { feelings, feelT } from "@/lib/feelings";
import { listStories, t3 } from "@/lib/katha";
import { istDayNumber } from "@/lib/content";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { isLang, t, type Lang } from "@/lib/i18n";

export async function generateMetadata(props: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/ask"][lang];
  return pageMeta(lang, "/ask", { title: c.title, description: c.desc, image: c.image });
}

export default async function AskPage(
  props: { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string; thread?: string; feel?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang).ask;
  const library = (await listStories()).map((x) => ({ slug: x.slug, title: t3(x.title, lang), minutes: x.minutes }));
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="deva-title" lang="sa">श्री</span>
        <h1>{d.title}</h1>
        <p>{d.sub}</p>
      </header>
      <ShreeChat lang={lang} examples={askOfDay(istDayNumber(), lang)} feelings={feelings(lang, library)} tx={feelT(lang)} initialFeel={searchParams.feel} initialQ={searchParams.q} threadId={searchParams.thread} />
    </div>
  );
}
