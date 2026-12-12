import fs from "node:fs";
import path from "node:path";
import type { Lang } from "./i18n";

const DATA = path.join(process.cwd(), "data");
const cache = new Map<string, unknown>();

function load<T>(rel: string): T {
  if (!cache.has(rel)) {
    cache.set(rel, JSON.parse(fs.readFileSync(path.join(DATA, rel), "utf8")));
  }
  return cache.get(rel) as T;
}

/* ---------------- Gita ---------------- */
export type Verse = {
  ref: string;
  chapter: number;
  verse: number;
  devanagari: string;
  iast: string;
  en: string;
  hi?: string;
  bn?: string;
  /** Word by word: each Sanskrit word (Devanagari) with its meaning, per language. */
  words?: { sa: string; bn?: string; hi?: string; en?: string }[];
  /** A short explanation of the verse, per language. */
  explain?: Partial<Record<Lang, string>>;
  origin: Partial<Record<Lang | "words_bn" | "explain_bn" | "words_hi" | "explain_hi" | "words_en" | "explain_en", "generated" | "human">>;
  preface?: { devanagari: string; iast: string; en: string; note: string };
};
export type Chapter = { n: number; sa: string; translit: string; en: string; hi?: string; bn?: string; verses: number };

export const gitaChapters = () => load<Chapter[]>("gita/chapters.json");
export const gitaChapter = (n: number) => load<{ chapter: number; verses: Verse[] }>(`gita/ch-${String(n).padStart(2, "0")}.json`).verses;
export function gitaVerse(c: number, v: number): Verse | undefined {
  if (c < 1 || c > 18) return undefined;
  return gitaChapter(c)[v - 1];
}
export function allGitaVerses(): Verse[] {
  return gitaChapters().flatMap((c) => gitaChapter(c.n));
}
/** The shloka in Bengali letters: the checked Bengali-script edition (data/gita/bn-script.json) when present. */
export function gitaBengaliScript(ref: string): string | undefined {
  if (!has("gita/bn-script.json")) return undefined;
  return load<{ verses: Record<string, string> }>("gita/bn-script.json").verses[ref];
}

/** Meaning in the requested language, falling back to English. */
export function verseMeaning(v: Verse, lang: Lang): { text: string; lang: Lang; origin?: string } {
  const own = lang === "en" ? v.en : v[lang];
  if (own) return { text: own, lang, origin: v.origin[lang] };
  return { text: v.en, lang: "en", origin: v.origin.en };
}

/** Day number in India time (changes at midnight IST), used to rotate the daily word and verse. */
export function istDayNumber(date = new Date()) {
  return Math.floor((date.getTime() + 5.5 * 3600_000) / 86400000);
}

/** Well-known verses rotated as "today's sloka" (each has Hindi and Bengali meanings). */
const DAILY = ["2.47", "2.14", "2.20", "2.22", "2.23", "2.48", "2.56", "2.62", "2.63", "2.70", "3.8", "3.19", "3.21", "3.27", "3.35", "4.7", "4.8", "4.11", "4.38", "4.39", "5.10", "5.18", "6.5", "6.6", "6.17", "6.26", "6.35", "7.7", "9.22", "9.26", "9.27", "10.20", "11.33", "12.13", "12.14", "12.15", "15.15", "16.21", "17.15", "18.46", "18.63", "18.65", "18.66", "18.78"];

export type DailyWord = { sa: string; tr: string; en: string; hi: string; bn: string; m: Record<Lang, string>; t: Record<Lang, string> };
export const dailyWords = () => load<DailyWord[]>("daily-words.json");

export function wordOfTheDay(date = new Date()): DailyWord {
  const w = dailyWords();
  return w[istDayNumber(date) % w.length];
}

export function verseOfTheDay(date = new Date()) {
  // Offset so the verse and the word do not always pair up the same way.
  const ref = DAILY[(istDayNumber(date) * 7 + 3) % DAILY.length];
  const [c, v] = ref.split(".").map(Number);
  return { verse: gitaVerse(c, v)! };
}

/* ---------------- Ramayana ---------------- */
export type Kanda = { slug: string; book: number; en: string; sa: string; hi?: string; bn?: string; cantos: number; cantoNumbers: number[]; missingCantos: number[]; sanskritVerses?: number };
export type KandaFull = Omit<Kanda, "cantos"> & {
  cantos: { n: number; title: string; text: string; hi?: string; bn?: string }[];

};
export const kandas = () => load<Kanda[]>("ramayana/kandas.json");
export const kanda = (slug: string) => (kandas().some((k) => k.slug === slug) ? load<KandaFull>(`ramayana/${slug}.json`) : undefined);

/* Krittibasi Ramayan (Bangla, Krittibas Ojha). Its own structure (pala), not aligned with Valmiki cantos. */
export type KrittibasSection = { n: number; title: string; text: string };
/* Other Ramayana editions: the complete Valmiki Sanskrit (by sarga) and Tulsidas's Ramcharitmanas. */
export type SaSarga = { n: number; verses: { n: number; sa: string }[]; rev: number | null };
export type SaKanda = { slug: string; sargas: SaSarga[] };
export type ManasBlock = { type: "chaupai" | "doha" | "chhand" | "shloka"; lines: string[] };
export type ManasSection = { n: number; blocks: ManasBlock[] };
export type ManasKanda = { slug: string; title: string; sections: ManasSection[] };
const has = (rel: string) => fs.existsSync(path.join(DATA, rel));
export const valmikiSa = (slug: string) => (has(`ramayana/sa/${slug}.json`) ? load<SaKanda>(`ramayana/sa/${slug}.json`) : undefined);
export const manas = (slug: string) => (has(`ramayana/manas/${slug}.json`) ? load<ManasKanda>(`ramayana/manas/${slug}.json`) : undefined);

/**
 * Chapter illustrations: one vector painting per Valmiki sarga (art bucket: ramayana/<kanda>/NNN.svg, with a small
 * WebP for lists in thumb/NNN.webp). Griffith's English cantos use the same picture where the numbering lines up,
 * and a canto→sarga map (data/ramayana/vectors.json) where it does not.
 */
export type RamImage = { src: string; thumb: string; w: number; h: number; title: string };

/**
 * Where the paintings are served from. By default the public Supabase Storage bucket "art"
 * (upload with `npm run upload:art`). NEXT_PUBLIC_ART_BASE_URL overrides it (a CDN, or "/img" to serve
 * from public/img locally). NEXT_PUBLIC_ART_VERSION is added as ?v=... - bump it after redrawing pictures.
 */
const ART_BASE = (
  process.env.NEXT_PUBLIC_ART_BASE_URL ||
  (process.env.NEXT_PUBLIC_SUPABASE_URL ? `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "")}/storage/v1/object/public/art` : "/img")
).replace(/\/+$/, "");
const ART_V = process.env.NEXT_PUBLIC_ART_VERSION ? `?v=${encodeURIComponent(process.env.NEXT_PUBLIC_ART_VERSION)}` : "";
const art = (epic: string, slug: string, n: number, title: string): RamImage => {
  const f = String(n).padStart(3, "0");
  return { src: `${ART_BASE}/${epic}/${slug}/${f}.svg${ART_V}`, thumb: `${ART_BASE}/${epic}/${slug}/thumb/${f}.webp${ART_V}`, w: 1200, h: 700, title };
};
type Vectors = Record<string, { titles: Record<string, string>; canto: Record<string, number> }>;
export function ramayanaImage(slug: string, n: number, ed: "sa" | "en" = "sa"): RamImage | undefined {
  if (!has("ramayana/vectors.json")) return undefined;
  const v = load<Vectors>("ramayana/vectors.json")[slug];
  if (!v) return undefined;
  let sarga: number | undefined = n;
  if (ed === "en") sarga = v.canto[String(n)] ?? (sargaMatchesCanto(slug) ? n : undefined);
  const title = sarga ? v.titles[String(sarga)] : undefined;
  if (!sarga || !title) return undefined;
  return art("ramayana", slug, sarga, title);
}

/** The Valmiki sarga a translated Griffith canto is matched to (the picture map). */
export function griffithCantoSarga(slug: string, canto: number): number | undefined {
  if (!has("ramayana/vectors.json")) return undefined;
  const v = load<Vectors>("ramayana/vectors.json")[slug];
  return v?.canto[String(canto)] ?? (sargaMatchesCanto(slug) ? canto : undefined);
}

/** The Valmiki sarga for a canto Griffith left out (used to send readers to Dutt's translation of it). */
export function griffithSarga(slug: string, canto: number): number | undefined {
  // Griffith numbered his cantos after the Bombay edition, and the cantos he omitted keep that number,
  // which is (to within a sarga or so) the Valmiki sarga in the Sanskrit edition here.
  const total = valmikiSa(slug)?.sargas.length ?? 0;
  return total ? Math.min(canto, total) : undefined;
}

/** Mahabharata illustrations: one vector painting per section (art bucket: mahabharata/<parva>/NNN.svg + thumb/NNN.webp). */
export function mahabharataImage(slug: string, n: number): RamImage | undefined {
  if (!has("mahabharata/vectors.json")) return undefined;
  const title = load<Record<string, Record<string, string>>>("mahabharata/vectors.json")[slug]?.[String(n)];
  if (!title) return undefined;
  return art("mahabharata", slug, n, title);
}

/**
 * Dutt's complete English prose translation (1891–94). Each section lists the Valmiki sarga(s) it matches
 * (empty = a section of Dutt's text with no sarga in the Sanskrit edition here) and its painting ("NNN" = the
 * sarga's painting, "xNNN" = a painting drawn for that extra section).
 */
export type DuttSection = { n: number; title: string; sargas: number[]; art: string; paras: string[] };
export type DuttKanda = { slug: string; sections: DuttSection[] };
export const dutt = (slug: string) => (has(`ramayana/dutt/${slug}.json`) ? load<DuttKanda>(`ramayana/dutt/${slug}.json`) : undefined);
export function duttImage(slug: string, s: DuttSection): RamImage {
  const f = s.art;
  return { src: `${ART_BASE}/ramayana/${slug}/${f}.svg${ART_V}`, thumb: `${ART_BASE}/ramayana/${slug}/thumb/${f}.webp${ART_V}`, w: 1200, h: 700, title: s.title };
}
/** The Dutt section that contains a Valmiki sarga. */
export const duttSectionForSarga = (slug: string, sarga: number) => dutt(slug)?.sections.find((s) => s.sargas.includes(sarga));

/** Ramayana editions: Griffith's and Dutt's English, Valmiki's Sanskrit, Tulsidas's Manas (Hindi/Awadhi), Krittibas (Bengali). */
export const RAM_EDITIONS = ["en", "dutt", "sa", "manas", "kb"] as const;
export type RamEdition = (typeof RAM_EDITIONS)[number];
export const isRamEdition = (x: unknown): x is RamEdition => typeof x === "string" && (RAM_EDITIONS as readonly string[]).includes(x);

/** How many readable parts each edition has for a kanda (0 = not available). */
export function editionCounts(slug: string): Record<RamEdition, number> {
  const k = kanda(slug);
  return {
    en: k?.cantos.length ?? 0,
    dutt: dutt(slug)?.sections.length ?? 0,
    sa: valmikiSa(slug)?.sargas.length ?? 0,
    manas: manas(slug)?.sections.length ?? 0,
    kb: krittibas(slug)?.sections.length ?? 0,
  };
}

/** Whole-work availability (any kanda), for the language picker on the index page. */
export function editionsAvailable(): Record<RamEdition, boolean> {
  const out = { en: false, dutt: false, sa: false, manas: false, kb: false } as Record<RamEdition, boolean>;
  for (const k of kandas()) for (const [e, n] of Object.entries(editionCounts(k.slug))) if (n) out[e as RamEdition] = true;
  return out;
}

/** The edition a reader sees first: Hindi → Ramcharitmanas, Bengali → Krittibas (when added), English → Griffith. */
export function defaultEdition(lang: Lang): RamEdition {
  const av = editionsAvailable();
  if (lang === "hi" && av.manas) return "manas";
  if (lang === "bn" && av.kb) return "kb";
  return "en";
}

/** Griffith's cantos and the Sanskrit sargas share numbering only where both have the same count. */
export function sargaMatchesCanto(slug: string) {
  const c = editionCounts(slug);
  return c.en > 0 && c.en === c.sa;
}

export type KrittibasKanda = { title: string; sections: KrittibasSection[] };
export function krittibas(slug: string): KrittibasKanda | undefined {
  const file = path.join(DATA, "ramayana", "krittibas.json");
  if (!fs.existsSync(file)) return undefined;
  const all = load<{ kandas: Record<string, KrittibasKanda> }>("ramayana/krittibas.json");
  const k = all.kandas?.[slug];
  return k && k.sections.length ? k : undefined;
}

/* ---------------- Mahabharata ---------------- */
export type Parva = { slug: string; book: number; en: string; sa: string; hi?: string; bn?: string; sections: number };
export type ParvaFull = Omit<Parva, "sections"> & { sections: { n: number; paras: string[]; hi?: string[]; bn?: string[] }[] };
export const parvas = () => load<Parva[]>("mahabharata/parvas.json");
export const parva = (slug: string) => (parvas().some((p) => p.slug === slug) ? load<ParvaFull>(`mahabharata/${slug}.json`) : undefined);

/* ---------------- Chalisa & Vastu ---------------- */
export type ChalisaLine = { n?: number; text: string; en: string; hi?: string; /** Bengali meaning. */ bn?: string; /** The Awadhi text written in Bengali script. */ textBn?: string };
export const chalisa = () => load<{ author: string; note: string; noteBn?: string; opening: ChalisaLine[]; chaupai: ChalisaLine[]; closing: ChalisaLine[] }>("chalisa.json");

type L3 = Record<Lang, string>;
export type VastuData = {
  directions: { code: string; sa: string; name: L3; element: L3; room: L3; text: L3 }[];
  rooms: { slug: string; name: L3; tips: Record<Lang, string[]> }[];
  pdfs: { slug: string; name: L3; desc: L3 }[];
};
export const vastu = () => load<VastuData>("vastu.json");

/* ---------------- Shop ---------------- */
export type Product = { slug: string; category: "pdf" | "jewelry"; tags: string[]; name: L3; desc: L3; price: number | null; image: string | null; url: string; memberFile?: string };
export const products = () => load<{ products: Product[] }>("products.json").products;
/** Outbound link to purnotashaj.shop with attribution so sales from this site can be tracked. */
export function shopLink(p: Product) {
  const u = new URL(p.url);
  u.searchParams.set("utm_source", "bhakti-stuti");
  u.searchParams.set("utm_medium", "referral");
  u.searchParams.set("utm_campaign", p.slug);
  return u.toString();
}

export type MemberItem = { slug: string; title: L3; summary: L3; body: L3 };
export const memberItems = () => load<{ items: MemberItem[] }>("members.json").items;

/** Display name of a chapter / kanda / parva in the reader's language. */
export function nameIn(item: { en: string; hi?: string; bn?: string }, lang: Lang) {
  return (lang !== "en" && item[lang]) || item.en;
}

/* ---------------- Bhajan playlists ---------------- */
export type Playlist = { slug: string; list?: string; videos?: string[]; channel: string; days: number[]; deva: string; title: L3; desc: L3 };
export const playlists = () => load<{ playlists: Playlist[] }>("playlists.json").playlists;
/** Traditional day-of-the-week devotion: Mon Shiv, Tue Hanuman, Wed Ganesh, Thu Krishna/Vishnu, Fri Devi, Sat Hanuman, Sun Ram/Aarti. */
/** Link to open a playlist on YouTube itself. */
export const playlistUrl = (p: Pick<Playlist, "list" | "videos">) =>
  p.videos?.length ? `https://www.youtube.com/watch_videos?video_ids=${p.videos.join(",")}` : `https://www.youtube.com/playlist?list=${p.list}`;
export function playlistForDay(weekday: number) {
  return playlists().find((p) => p.days.includes(weekday)) ?? playlists()[0];
}

/** Day of the week in India (0 = Sunday). */
export function istWeekday(date = new Date()) {
  const wd = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", weekday: "short" }).format(date);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wd);
}

/** Katha (children's stories): page N's painting, hosted in the `art` bucket at katha/<slug>/NNN.svg. */
export const kathaImage = (slug: string, n: number, title = "") => art("katha", slug, n, title);
/** Any path inside the `art` bucket → public URL (used for pictures uploaded from the admin). */
export const artUrl = (p: string) => `${ART_BASE}/${p.replace(/^\/+/, "")}${ART_V}`;
