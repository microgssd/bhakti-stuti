import type { Metadata } from "next";
import ShreeChat from "@/components/ShreeChat";
import { isLang, t, type Lang } from "@/lib/i18n";

export const metadata: Metadata = { title: "Shree AI — answers from the scriptures" };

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
      <ShreeChat lang={lang} initialQ={searchParams.q} threadId={searchParams.thread} />
    </div>
  );
}
