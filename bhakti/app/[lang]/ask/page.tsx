import type { Metadata } from "next";
import ShreeChat from "@/components/ShreeChat";
import { askOfDay } from "@/lib/ask-questions";
import { istDayNumber } from "@/lib/content";
import { pageMeta } from "@/lib/site";
import { SEO } from "@/lib/seo-copy";
import { isLang, t, type Lang } from "@/lib/i18n";

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const c = SEO["/ask"][lang];
  return pageMeta(lang, "/ask", { title: c.title, description: c.desc, image: c.image });
}

export default function AskPage({ params, searchParams }: { params: { lang: string }; searchParams: { q?: string; thread?: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const d = t(lang).ask;
  return (
    <div className="wrap">
      <header className="page-top">
        <span className="deva-title" lang="sa">श्री</span>
        <h1>{d.title}</h1>
        <p>{d.sub}</p>
      </header>
      <ShreeChat lang={lang} examples={askOfDay(istDayNumber(), lang)} initialQ={searchParams.q} threadId={searchParams.thread} />
    </div>
  );
}
