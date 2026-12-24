import type { Metadata } from "next";
import { kanda, kandas, nameIn } from "@/lib/content";
import KandaView from "./KandaView";
import { pageMeta } from "@/lib/site";
import { isLang, type Lang } from "@/lib/i18n";

export async function generateMetadata(props: { params: Promise<{ lang: string; kanda: string }> }): Promise<Metadata> {
  const params = await props.params;
  const lang = (isLang(params.lang) ? params.lang : "en") as Lang;
  const k = kanda(params.kanda);
  if (!k) return { title: "Ramayana" };
  const name = nameIn(k, lang);
  return pageMeta(lang, `/ramayana/${k.slug}`, {
    title: lang === "en" ? `Ramayana · ${k.en} — read online` : lang === "hi" ? `रामायण · ${name} — ऑनलाइन पढ़ें` : `রামায়ণ · ${name} — অনলাইনে পড়ুন`,
    description: lang === "en" ? `${k.en} of the Ramayana: Valmiki's Sanskrit, Griffith's English, Dutt's prose, Tulsidas's Ramcharitmanas and the Bengali Krittibas.` : lang === "hi" ? `रामायण का ${name}: वाल्मीकि रामायण संस्कृत में, श्रीरामचरितमानस और कृत्तिवासी रामायण।` : `রামায়ণের ${name}: বাল্মীকি রামায়ণ সংস্কৃতে, রামচরিতমানস ও কৃত্তিবাসী রামায়ণ।`,
    image: "/og/ramayana.jpg",
  });
}

// Built at deploy time for every kanda and language and served from the CDN. Links with ?ed=, ?view= or ?s= are
// rewritten by middleware.ts to ./v/[ed] (and ./v/[ed]/[s]) so those are cached too.
export const revalidate = 604800;
export function generateStaticParams() {
  return kandas().map((k) => ({ kanda: k.slug }));
}

export default async function KandaPage(props: { params: Promise<{ lang: string; kanda: string }> }) {
  const params = await props.params;
  return <KandaView params={params} searchParams={{}} />;
}
