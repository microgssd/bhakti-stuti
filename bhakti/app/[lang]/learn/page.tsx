import type { Metadata } from "next";
import Tutorials from "@/components/Tutorials";
import { ANDROID_APP_URL, androidAppHref } from "@/lib/app-links";
import { isLang, type Lang } from "@/lib/i18n";
import { tutT } from "@/lib/i18n-tutorials";
import { pageMeta } from "@/lib/site";
import { cardFor, listTutorials } from "@/lib/tutorials";

export const revalidate = 3600;
export function generateStaticParams() { return [{ lang: "en" }, { lang: "hi" }, { lang: "bn" }]; }

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const t = tutT(lang);
  return pageMeta(lang, "/learn", { title: t.pc, description: t.desc });
}

/** Tutorial videos, chosen in Admin → Videos. */
export default async function LearnPage({ params }: { params: { lang: string } }) {
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const cards = (await listTutorials()).map((x) => cardFor(x, lang)).filter((c) => c.steps.length > 0 || c.yt || c.film);
  return <Tutorials lang={lang} cards={cards} t={tutT(lang)} download={androidAppHref(lang)} external={!!ANDROID_APP_URL} />;
}
