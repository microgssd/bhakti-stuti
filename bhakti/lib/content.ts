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

/** A chapter's Sanskrit name in Bengali letters and Roman (IAST), from the Bengali-script edition. */
export function gitaChapterNames(n: number): { bn?: string; iast?: string } {
  if (!has("gita/bn-script.json")) return {};
  return load<{ chapters: Record<string, { bn: string; iast: string }> }>("gita/bn-script.json").chapters[String(n)] ?? {};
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

/** src: where the word is taught, as "<book>:<place>", e.g. "gita:2.47" or "katha" (book only). See SCRIPTURES. */
export type DailyWord = { sa: string; tr: string; en: string; hi: string; bn: string; m: Record<Lang, string>; t: Record<Lang, string>; src?: string };
export const dailyWords = () => load<DailyWord[]>("daily-words.json");

/** Scripture names for the "source" line under the word of the day. */
export const SCRIPTURES: Record<string, Record<Lang, string>> = {
  gita: { en: "Bhagavad Gita", hi: "भगवद्गीता", bn: "ভগবদ্গীতা" },
  ys: { en: "Yoga Sutra", hi: "योगसूत्र", bn: "যোগসূত্র" },
  rv: { en: "Rig Veda", hi: "ऋग्वेद", bn: "ঋগ্বেদ" },
  yv: { en: "Yajur Veda", hi: "यजुर्वेद", bn: "যজুর্বেদ" },
  av: { en: "Atharva Veda", hi: "अथर्ववेद", bn: "অথর্ববেদ" },
  isha: { en: "Isha Upanishad", hi: "ईशोपनिषद्", bn: "ঈশোপনিষদ" },
  kena: { en: "Kena Upanishad", hi: "केनोपनिषद्", bn: "কেনোপনিষদ" },
  katha: { en: "Katha Upanishad", hi: "कठोपनिषद्", bn: "কঠোপনিষদ" },
  mundaka: { en: "Mundaka Upanishad", hi: "मुण्डकोपनिषद्", bn: "মুণ্ডকোপনিষদ" },
  mandukya: { en: "Mandukya Upanishad", hi: "माण्डूक्योपनिषद्", bn: "মাণ্ডূক্যোপনিষদ" },
  taittiriya: { en: "Taittiriya Upanishad", hi: "तैत्तिरीयोपनिषद्", bn: "তৈত্তিরীয়োপনিষদ" },
  aitareya: { en: "Aitareya Upanishad", hi: "ऐतरेयोपनिषद्", bn: "ঐতরেয়োপনিষদ" },
  chandogya: { en: "Chandogya Upanishad", hi: "छान्दोग्योपनिषद्", bn: "ছান্দোগ্যোপনিষদ" },
  brihad: { en: "Brihadaranyaka Upanishad", hi: "बृहदारण्यकोपनिषद्", bn: "বৃহদারণ্যকোপনিষদ" },
  shvet: { en: "Shvetashvatara Upanishad", hi: "श्वेताश्वतरोपनिषद्", bn: "শ্বেতাশ্বতরোপনিষদ" },
  maha: { en: "Maha Upanishad", hi: "महोपनिषद्", bn: "মহোপনিষদ" },
  bhagavata: { en: "Bhagavata Purana", hi: "श्रीमद्भागवत", bn: "শ্রীমদ্ভাগবত" },
  ramayana: { en: "Valmiki Ramayana", hi: "वाल्मीकि रामायण", bn: "বাল্মীকি রামায়ণ" },
  manas: { en: "Ramcharitmanas", hi: "रामचरितमानस", bn: "রামচরিতমানস" },
  mbh: { en: "Mahabharata", hi: "महाभारत", bn: "মহাভারত" },
  manu: { en: "Manusmriti", hi: "मनुस्मृति", bn: "মনুস্মৃতি" },
  nbs: { en: "Narada Bhakti Sutra", hi: "नारद भक्ति सूत्र", bn: "নারদ ভক্তিসূত্র" },
  vc: { en: "Vivekachudamani", hi: "विवेकचूडामणि", bn: "বিবেকচূড়ামণি" },
  devi: { en: "Devi Mahatmya", hi: "देवी माहात्म्य", bn: "দেবীমাহাত্ম্য" },
  vedas: { en: "the Vedas", hi: "वेद", bn: "বেদ" },
  upanishads: { en: "the Upanishads", hi: "उपनिषद्", bn: "উপনিষদ" },
  puranas: { en: "the Puranas", hi: "पुराण", bn: "পুরাণ" },
};

/** "gita:2.47" -> "Bhagavad Gita 2.47" in the reader's language (digits in their script). */
export function scriptureLabel(src: string | undefined, lang: Lang): string {
  if (!src) return "";
  const [book, place] = src.split(":");
  const name = SCRIPTURES[book]?.[lang];
  if (!name) return "";
  const digits = (x: string) => (lang === "en" ? x : x.replace(/[0-9]/g, (c) => (lang === "hi" ? "०१२३४५६७८९" : "০১২৩৪৫৬৭৮৯")[Number(c)]));
  return place ? `${name} ${digits(place)}` : name;
}

/** One word for each day of the year (by the date in India): 366 words, so none repeats within a year. */
export function wordOfTheDay(date = new Date()): DailyWord {
  const w = dailyWords();
  const ist = new Date(date.getTime() + 5.5 * 3600_000);
  const dayOfYear = Math.floor((Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - Date.UTC(ist.getUTCFullYear(), 0, 1)) / 86400000);
  return w[dayOfYear % w.length];
}

/**
 * Today's Gita shloka: the same rule as the app (lib/features/home/daily_wisdom.dart), so the website and the app
 * show the same verse on the same India date. Chapter 1 and 2.1–2.10 are left out of the pool (643 verses).
 */
export function verseOfTheDay(date = new Date()) {
  const pool = allGitaVerses().filter((v) => v.chapter > 2 || (v.chapter === 2 && v.verse > 10));
  return { verse: pool[dailyIndex(istDayNumber(date), pool.length, 17)] };
}

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

/**
 * The pool index for a day, exactly as the app's dailyIndex(): stepping by a number that shares no factor with n
 * visits every item once before any repeats, and neighbouring days land far apart in the book.
 */
export function dailyIndex(day: number, n: number, salt = 0): number {
  if (n <= 1) return 0;
  let step = Math.round(n * 0.382);
  while (gcd(step, n) !== 1) step++;
  return (((day % n) * step) + salt) % n;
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
export type Product = { slug: string; category: "pdf" | "jewelry"; tags: string[]; name: L3; desc: L3; price: number | null; image: string | null; memberFile?: string };
export const products = () => load<{ products: Product[] }>("products.json").products;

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
