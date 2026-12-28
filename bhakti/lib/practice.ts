/** Shared definitions for member practice features (used on server and in the browser). */
import type { Lang } from "./i18n";

type T3 = Record<Lang, string>;

/** Japa mantras, each in the script of the reader's language. The id is what is stored; never reorder, only append. */
export const MANTRAS: { id: number; text: T3; name: T3 }[] = [
  { id: 0, text: { en: "Shri Ram Jai Ram Jai Jai Ram", hi: "श्री राम जय राम जय जय राम", bn: "শ্রী রাম জয় রাম জয় জয় রাম" }, name: { en: "Shri Ram Jai Ram", hi: "श्री राम जय राम", bn: "শ্রী রাম জয় রাম" } },
  { id: 1, text: { en: "Hare Krishna Hare Krishna Krishna Krishna Hare Hare, Hare Rama Hare Rama Rama Rama Hare Hare", hi: "हरे कृष्ण हरे कृष्ण कृष्ण कृष्ण हरे हरे । हरे राम हरे राम राम राम हरे हरे ॥", bn: "হরে কৃষ্ণ হরে কৃষ্ণ কৃষ্ণ কৃষ্ণ হরে হরে । হরে রাম হরে রাম রাম রাম হরে হরে ॥" }, name: { en: "Hare Krishna Mahamantra", hi: "हरे कृष्ण महामंत्र", bn: "হরে কৃষ্ণ মহামন্ত্র" } },
  { id: 2, text: { en: "Om Namah Shivaya", hi: "ॐ नमः शिवाय", bn: "ওঁ নমঃ শিবায়" }, name: { en: "Om Namah Shivaya", hi: "ॐ नमः शिवाय", bn: "ওঁ নমঃ শিবায়" } },
  { id: 3, text: { en: "Om Namo Bhagavate Vasudevaya", hi: "ॐ नमो भगवते वासुदेवाय", bn: "ওঁ নমো ভগবতে বাসুদেবায়" }, name: { en: "Om Namo Bhagavate Vasudevaya", hi: "ॐ नमो भगवते वासुदेवाय", bn: "ওঁ নমো ভগবতে বাসুদেবায়" } },
  { id: 4, text: { en: "Om Gam Ganapataye Namah", hi: "ॐ गं गणपतये नमः", bn: "ওঁ গং গণপতয়ে নমঃ" }, name: { en: "Om Gam Ganapataye Namah", hi: "ॐ गं गणपतये नमः", bn: "ওঁ গং গণপতয়ে নমঃ" } },
  { id: 5, text: { en: "Om Ham Hanumate Namah", hi: "ॐ हं हनुमते नमः", bn: "ওঁ হং হনুমতে নমঃ" }, name: { en: "Om Ham Hanumate Namah", hi: "ॐ हं हनुमते नमः", bn: "ওঁ হং হনুমতে নমঃ" } },
  { id: 6, text: { en: "Om Namo Narayanaya", hi: "ॐ नमो नारायणाय", bn: "ওঁ নমো নারায়ণায়" }, name: { en: "Om Namo Narayanaya", hi: "ॐ नमो नारायणाय", bn: "ওঁ নমো নারায়ণায়" } },
  { id: 7, text: { en: "Om Dum Durgayai Namah", hi: "ॐ दुं दुर्गायै नमः", bn: "ওঁ দুং দুর্গায়ৈ নমঃ" }, name: { en: "Om Dum Durgayai Namah", hi: "ॐ दुं दुर्गायै नमः", bn: "ওঁ দুং দুর্গায়ৈ নমঃ" } },
  { id: 8, text: { en: "Radhe Radhe", hi: "राधे राधे", bn: "রাধে রাধে" }, name: { en: "Radhe Radhe", hi: "राधे राधे", bn: "রাধে রাধে" } },
  { id: 9, text: { en: "", hi: "", bn: "" }, name: { en: "My own mantra", hi: "मेरा मंत्र", bn: "আমার মন্ত্র" } },
];
export const isMantra = (n: unknown): n is number => Number.isInteger(n) && MANTRAS.some((m) => m.id === n);

/** Guided paths. Day n opens n−1 days after the start (India time), so a path takes at least its length in days. */
export type PathId = "gita-18" | "sundarkand-9" | "chalisa-40";
export const PATHS: Record<PathId, { days: number; name: T3; about: T3; dayLink: (n: number) => string; dayLabel: (n: number, lang: Lang) => string }> = {
  "gita-18": {
    days: 18,
    name: { en: "Gita in 18 days", hi: "18 दिनों में गीता", bn: "১৮ দিনে গীতা" },
    about: { en: "One chapter of the Bhagavad Gita each day.", hi: "प्रतिदिन भगवद्गीता का एक अध्याय।", bn: "প্রতিদিন ভগবদ্গীতার একটি অধ্যায়।" },
    dayLink: (n) => `/gita/${n}`,
    dayLabel: (n, l) => (l === "hi" ? `अध्याय ${n}` : l === "bn" ? `অধ্যায় ${n}` : `Chapter ${n}`),
  },
  "sundarkand-9": {
    days: 9,
    name: { en: "Sundarkand in 9 days", hi: "9 दिनों में सुन्दरकाण्ड", bn: "৯ দিনে সুন্দরকাণ্ড" },
    about: { en: "Tulsidas's Sundarkand (Ramcharitmanas), a few sections each day.", hi: "तुलसीदास कृत सुन्दरकाण्ड (रामचरितमानस), प्रतिदिन कुछ खण्ड।", bn: "তুলসীদাসের সুন্দরকাণ্ড (রামচরিতমানস), প্রতিদিন কয়েকটি অংশ।" },
    dayLink: (n) => `/ramayana/sundara/manas/${sundarStart(n)}`,
    dayLabel: (n, l) => {
      const [a, b] = [sundarStart(n), sundarStart(n + 1) - 1];
      return l === "hi" ? `खण्ड ${a}–${b}` : l === "bn" ? `অংশ ${a}–${b}` : `Sections ${a}–${b}`;
    },
  },
  "chalisa-40": {
    days: 40,
    name: { en: "Hanuman Chalisa · 40-day sankalp", hi: "हनुमान चालीसा · 40 दिन का संकल्प", bn: "হনুমান চালিশা · ৪০ দিনের সংকল্প" },
    about: { en: "Recite the Hanuman Chalisa once every day for 40 days.", hi: "40 दिनों तक प्रतिदिन एक बार हनुमान चालीसा का पाठ।", bn: "৪০ দিন ধরে প্রতিদিন একবার হনুমান চালিশা পাঠ।" },
    dayLink: () => `/chalisa`,
    dayLabel: (n, l) => (l === "hi" ? `दिन ${n}` : l === "bn" ? `দিন ${n}` : `Day ${n}`),
  },
};
export const isPath = (p: unknown): p is PathId => typeof p === "string" && p in PATHS;

/** Sundarkand has 60 sections: days 1–6 get 7 each, days 7–9 get 6 each. */
const SUNDAR_SECTIONS = 60;
export function sundarStart(day: number) {
  const per = [7, 7, 7, 7, 7, 7, 6, 6, 6];
  let s = 1;
  for (let i = 1; i < day && i <= 9; i++) s += per[i - 1];
  return Math.min(s, SUNDAR_SECTIONS + 1);
}

/** Days between two YYYY-MM-DD dates. */
export const dayDiff = (a: string, b: string) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400_000);
/** Highest day number that is open today. */
export const openDays = (startedOn: string, today: string, total: number) => Math.max(0, Math.min(total, dayDiff(startedOn, today) + 1));
export const isDone = (mask: number | string, n: number) => (BigInt(mask) >> BigInt(n - 1)) & 1n ? true : false;
export const doneCount = (mask: number | string, total: number) => Array.from({ length: total }, (_, i) => isDone(mask, i + 1)).filter(Boolean).length;

/** Reading marks and notes are keyed by short ids, e.g. gita:2.47, gita:ch2, ram:bala:5, manas:sundara:12. */
export const ITEM = /^(gita|ram|sa|manas|kb|vidhi|dutt):[a-z0-9.:-]{1,34}$/;
export const isItem = (s: unknown): s is string => typeof s === "string" && ITEM.test(s);

/** Consecutive days (ending today or yesterday) with any japa. */
export function streak(days: Set<string>, today: string) {
  const prev = (d: string) => new Date(Date.parse(d + "T00:00:00Z") - 86400_000).toISOString().slice(0, 10);
  let d = days.has(today) ? today : prev(today);
  let n = 0;
  while (days.has(d)) { n++; d = prev(d); }
  return n;
}

/** Certificate ids: 10 characters, no look-alikes. */
const SAFE = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const newCertId = (bytes: Uint8Array) => [...bytes.slice(0, 10)].map((b) => SAFE[b % SAFE.length]).join("");

/** Names on certificates: letters (any script), spaces, dots, hyphens, apostrophes. */
export const cleanName = (s: unknown) =>
  typeof s === "string" ? s.normalize("NFC").replace(/[^\p{L}\p{M}\s.'-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 60) : "";

/** What a member can be reminded about. */
export const REMINDER_KINDS = ["ekadashi", "purnima", "amavasya", "family", "sankalp", "japa"] as const;
