import type { Lang } from "../i18n";
import type { Kaal } from "../festival-dates";
import type { Tone } from "@/components/icons/VidhiArt";

/** Text in [en, hi, bn] order, kept short in the data files. */
export type R3 = [string, string, string];
export type RawStep = string | { t: R3; d: R3; m?: string };
export type Cat = "foundations" | "weekly" | "bengali" | "festivals" | "life" | "ancestors";
export type When =
  | { kind: "daily" }
  | { kind: "weekly"; weekday: number } // 0 = Sunday
  | { kind: "tithi"; tithi: number | number[]; month: number; kaal: Kaal } // month -1 = every month
  | { kind: "ekadashi" }
  | { kind: "solar"; text: R3; rashi?: number } // fixed by the sun: entry into a sidereal sign (0 = Mesha … 9 = Makara)
  | { kind: "any" }; // whenever needed (life events)

export type RawVidhi = {
  slug: string;
  cat: Cat;
  art: { main: string; left: string; right: string; tone: Tone };
  name: R3;
  deity?: R3;
  region: "bengal" | "pan" | "north" | "east";
  level: 1 | 2 | 3; // 1 simple at home, 2 needs care, 3 elaborate / priest helps
  mins: number;
  when: When;
  timing: R3; // the plain-words "when" line
  about: R3;
  samagri: string[]; // ids from SAMAGRI
  steps: RawStep[];
  mantra: string; // the vidhi's main mantra, Devanagari
  bhog?: R3;
  dos: R3[];
  donts: R3[];
  tips: R3[]; // members
  note?: R3; // regional or safety note
  priest?: boolean; // priest-led: we give an overview and a checklist
  related?: string[];
};

export type T3 = Record<Lang, string>;
export const L = (r: R3, lang: Lang) => (lang === "en" ? r[0] : lang === "hi" ? r[1] : r[2]);
