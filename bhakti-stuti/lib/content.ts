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
  origin: Partial<Record<Lang, "generated" | "human">>;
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
/** Meaning in the requested language, falling back to English. */
export function verseMeaning(v: Verse, lang: Lang): { text: string; lang: Lang; origin?: string } {
  const own = lang === "en" ? v.en : v[lang];
  if (own) return { text: own, lang, origin: v.origin[lang] };
  return { text: v.en, lang: "en", origin: v.origin.en };
}

/** A small set of well-known verses rotated as "verse of the day". */
const DAILY = ["2.47", "2.14", "2.20", "2.48", "3.19", "3.35", "4.7", "4.8", "6.5", "6.35", "9.22", "12.13", "12.15", "18.66", "2.62", "2.63", "5.18", "6.17", "9.26", "15.7", "18.78"];
const DAILY_WORD: Record<string, { sa: string; en: string }> = {
  "2.47": { sa: "कर्म", en: "karma · action" }, "2.14": { sa: "तितिक्षा", en: "titiksha · endurance" }, "2.20": { sa: "आत्मा", en: "atma · the self" },
  "2.48": { sa: "समत्व", en: "samatva · evenness" }, "3.19": { sa: "असक्त", en: "asakta · unattached" }, "3.35": { sa: "स्वधर्म", en: "svadharma · one's own duty" },
  "4.7": { sa: "धर्म", en: "dharma · righteousness" }, "4.8": { sa: "युगे युगे", en: "yuge yuge · age after age" }, "6.5": { sa: "मन", en: "manas · the mind" },
  "6.35": { sa: "अभ्यास", en: "abhyasa · practice" }, "9.22": { sa: "योगक्षेम", en: "yogakshema · care" }, "12.13": { sa: "करुणा", en: "karuna · compassion" },
  "12.15": { sa: "शान्ति", en: "shanti · calm" }, "18.66": { sa: "शरण", en: "sharana · refuge" }, "2.62": { sa: "सङ्ग", en: "sanga · attachment" },
  "2.63": { sa: "क्रोध", en: "krodha · anger" }, "5.18": { sa: "समदर्शी", en: "samadarshi · equal vision" }, "6.17": { sa: "युक्त", en: "yukta · balance" },
  "9.26": { sa: "भक्ति", en: "bhakti · devotion" }, "15.7": { sa: "अंश", en: "amsha · a part of the divine" }, "18.78": { sa: "श्री", en: "shri · grace" },
};
export function verseOfTheDay(date = new Date()) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start) / 86400000);
  const ref = DAILY[day % DAILY.length];
  const [c, v] = ref.split(".").map(Number);
  return { verse: gitaVerse(c, v)!, word: DAILY_WORD[ref] };
}

/* ---------------- Ramayana ---------------- */
export type Kanda = { slug: string; book: number; en: string; sa: string; hi?: string; bn?: string; cantos: number; cantoNumbers: number[]; missingCantos: number[]; sanskritVerses: number };
export type KandaFull = Omit<Kanda, "cantos"> & {
  cantos: { n: number; title: string; text: string; hi?: string; bn?: string }[];
  sanskrit: { n: number; devanagari: string }[];
};
export const kandas = () => load<Kanda[]>("ramayana/kandas.json");
export const kanda = (slug: string) => (kandas().some((k) => k.slug === slug) ? load<KandaFull>(`ramayana/${slug}.json`) : undefined);

/* Krittibasi Ramayan (Bangla, Krittibas Ojha). Its own structure (pala), not aligned with Valmiki cantos. */
export type KrittibasSection = { n: number; title: string; text: string };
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
export type ChalisaLine = { n?: number; text: string; en: string; hi?: string; bn?: string };
export const chalisa = () => load<{ author: string; note: string; opening: ChalisaLine[]; chaupai: ChalisaLine[]; closing: ChalisaLine[] }>("chalisa.json");

type L3 = Record<Lang, string>;
export type VastuData = {
  directions: { code: string; sa: string; name: L3; element: L3; room: L3; text: L3 }[];
  rooms: { slug: string; name: L3; tips: Record<Lang, string[]> }[];
  pdfs: { slug: string; name: L3; desc: L3 }[];
};
export const vastu = () => load<VastuData>("vastu.json");

/* ---------------- Shop ---------------- */
export type Product = { slug: string; category: "pdf" | "jewelry"; tags: string[]; name: L3; desc: L3; price: number | null; image: string | null; url: string };
export const products = () => load<{ products: Product[] }>("products.json").products;
/** Outbound link to purnotashaj.shop with attribution so sales from this site can be tracked. */
export function shopLink(p: Product) {
  const u = new URL(p.url);
  u.searchParams.set("utm_source", "bhakti-stuti");
  u.searchParams.set("utm_medium", "referral");
  u.searchParams.set("utm_campaign", p.slug);
  return u.toString();
}

/** Display name of a chapter / kanda / parva in the reader's language. */
export function nameIn(item: { en: string; hi?: string; bn?: string }, lang: Lang) {
  return (lang !== "en" && item[lang]) || item.en;
}

/* ---------------- Bhajan playlists ---------------- */
export type Playlist = { slug: string; list: string; channel: string; days: number[]; deva: string; title: L3; desc: L3 };
export const playlists = () => load<{ playlists: Playlist[] }>("playlists.json").playlists;
/** Traditional day-of-the-week devotion: Mon Shiv, Tue Hanuman, Wed Ganesh, Thu Krishna/Vishnu, Fri Devi, Sat Hanuman, Sun Ram/Aarti. */
export function playlistForDay(weekday: number) {
  return playlists().find((p) => p.days.includes(weekday)) ?? playlists()[0];
}

/** Day of the week in India (0 = Sunday). */
export function istWeekday(date = new Date()) {
  const wd = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", weekday: "short" }).format(date);
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(wd);
}
