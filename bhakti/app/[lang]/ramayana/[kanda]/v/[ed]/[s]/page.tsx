import type { Metadata } from "next";
import { kanda } from "@/lib/content";
import KandaView from "../../../KandaView";

export function generateMetadata({ params }: { params: { kanda: string } }): Metadata {
  const k = kanda(params.kanda);
  return { title: k ? `Ramayana · ${k.en}` : "Ramayana", robots: { index: false } };
}

// Reached through middleware.ts from /<lang>/ramayana/<kanda>?ed=<edition>&s=<section>. Cached after the first visit.
export const revalidate = 604800;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export default function KandaSectionPage({ params }: { params: { lang: string; kanda: string; ed: string; s: string } }) {
  return <KandaView params={params} searchParams={{ ed: params.ed, s: params.s }} />;
}
