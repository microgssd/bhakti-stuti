import type { Metadata } from "next";
import { kanda, kandas } from "@/lib/content";
import KandaView from "./KandaView";

export function generateMetadata({ params }: { params: { kanda: string } }): Metadata {
  const k = kanda(params.kanda);
  return { title: k ? `Ramayana · ${k.en}` : "Ramayana" };
}

// Built at deploy time for every kanda and language and served from the CDN. Links with ?ed=, ?view= or ?s= are
// rewritten by middleware.ts to ./v/[ed] (and ./v/[ed]/[s]) so those are cached too.
export const revalidate = 604800;
export function generateStaticParams() {
  return kandas().map((k) => ({ kanda: k.slug }));
}

export default function KandaPage({ params }: { params: { lang: string; kanda: string } }) {
  return <KandaView params={params} searchParams={{}} />;
}
