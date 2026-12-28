import type { Metadata } from "next";
import { kanda } from "@/lib/content";
import KandaView from "../../../KandaView";

export async function generateMetadata(props: { params: Promise<{ kanda: string }> }): Promise<Metadata> {
  const params = await props.params;
  const k = kanda(params.kanda);
  return { title: k ? `Ramayana · ${k.en}` : "Ramayana", robots: { index: false } };
}

// Reached through middleware.ts from /<lang>/ramayana/<kanda>?ed=<edition>&s=<section>. Cached after the first visit.
export const revalidate = 604800;
export const dynamicParams = true;
export function generateStaticParams() {
  return [];
}

export default async function KandaSectionPage(
  props: { params: Promise<{ lang: string; kanda: string; ed: string; s: string }> }
) {
  const params = await props.params;
  return <KandaView params={params} searchParams={{ ed: params.ed, s: params.s }} />;
}
