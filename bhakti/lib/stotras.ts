/**
 * Traditional stotras (and one Hindi aarti) recited at the vratas, in their original words — the same texts
 * as the mobile app (v1.5.1). Each is in three scripts with identical words: Devanagari, Bengali script and
 * Roman (IAST). Nothing is translated.
 */
import type { Lang } from "./i18n";
import data from "@/data/vrat-stotras.json";

export type StotraScript = "deva" | "beng" | "latn";
export type Stotra = { id: string; lang: "sa" | "hi"; title: Record<Lang, string>; source: Record<Lang, string>; lines: Record<StotraScript, string[]> };
const D = data as unknown as { stotras: Record<string, Stotra>; byVrat: Record<string, string[]> };

export const stotrasFor = (vrat: string): Stotra[] => (D.byVrat[vrat] ?? []).map((id) => D.stotras[id]).filter(Boolean);
