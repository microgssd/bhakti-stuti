import data from "@/data/chanakya.json";
import { dailyIndex, istDayNumber } from "./content";

export type ChanakyaVerse = { n: number; sa: string; beng: string; latn: string; en: string; hi: string; bn: string; era?: boolean };
export type ChanakyaChapter = { n: number; verses: ChanakyaVerse[] };

export const CHANAKYA: ChanakyaChapter[] = (data as { chapters: ChanakyaChapter[] }).chapters;
export const chanakyaChapter = (n: number) => CHANAKYA.find((c) => c.n === n);
export const CHANAKYA_TOTAL = CHANAKYA.reduce((a, c) => a + c.verses.length, 0);

const ASKS = /chanakya|chaanakya|chanakyа|kautilya|चाणक्य|चानक्य|कौटिल्य|চাণক্য|চানক্য|কৌটিল্য/i;
/** Does the question name Chanakya / Kautilya (any script)? */
export const asksChanakya = (q: string) => ASKS.test(q);

const DIGITS: Record<string, string> = Object.fromEntries([..."०१२३४५६७८९"].map((d, i) => [d, String(i)]).concat([..."০১২৩৪৫৬৭৮৯"].map((d, i) => [d, String(i)])));
const ascii = (s: string) => s.replace(/[०-९০-৯]/g, (d) => DIGITS[d]);

/**
 * Shree AI: passages pinned because the question names Chanakya and points at a place —
 * a verse ("Chanakya Niti 3.11", "चाणक्य नीति ३.११") or a whole chapter ("chapter 5", "अध्याय 5").
 * Topic questions ("what does Chanakya say about friends?") go through the search index instead.
 */
export function chanakyaSourcesFor(question: string) {
  if (!ASKS.test(question)) return [];
  const q = ascii(question);
  const ref = q.match(/(\d{1,2})\s*[.:]\s*(\d{1,2})/);
  const chap = q.match(/(?:chapter|ch\.?|adhyay|adhyaya|अध्याय|অধ্যায়)\s*(\d{1,2})/i);
  let pick: { c: number; v: ChanakyaVerse }[] = [];
  if (ref) {
    const v = chanakyaChapter(+ref[1])?.verses.find((x) => x.n === +ref[2]);
    if (v) pick = [{ c: +ref[1], v }];
  } else if (chap) {
    const c = chanakyaChapter(+chap[1]);
    if (c) pick = c.verses.slice(0, 10).map((v) => ({ c: c.n, v }));
  }
  return pick.map(({ c, v }) => ({
    cite: `CHANAKYA ${c}.${v.n}`,
    label: `Chanakya Niti ${c}.${v.n}`,
    href: `/chanakya/${c}#v${v.n}`,
    original: v.sa,
    text: `Chanakya Niti, chapter ${c}, verse ${v.n}. Meaning: ${v.en}${v.era ? " (This verse reflects the social views of its era; if you use it, say so and do not present it as advice for today.)" : ""}`,
  }));
}

const STOP = new Set("a an the of to in on and or is are be what which who how does do did should one his her its their with for from by as at it this that not no say said says about tell me chanakya niti verse shloka क्या है के की का में को से और भी कहते कहा चाणक्य नीति কী কি এর ও আর বলেন বলে চাণক্য নীতি".split(" "));
const words = (s: string) => s.toLowerCase().replace(/[^a-z\u0900-\u097f\u0980-\u09ff\s]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));

/** Backup when the search index found no Chanakya verse (e.g. a Hindi/Bangla question with the keyword step down): match the question against the meanings in all three languages. */
export function chanakyaFallback(question: string) {
  const q = new Set(words(question));
  const all = CHANAKYA.flatMap((c) => c.verses.map((v) => ({ c: c.n, v })));
  let pick = all
    .map((x) => ({ x, s: words(`${x.v.en} ${x.v.hi} ${x.v.bn}`).filter((w) => q.has(w)).length }))
    .filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 5).map((r) => r.x);
  if (!pick.length) pick = [[3, 11], [1, 12], [2, 13], [5, 12], [13, 2]].map(([c, n]) => ({ c, v: chanakyaChapter(c)!.verses[n - 1] })).filter((x) => x.v);
  return pick.map(({ c, v }) => ({
    cite: `CHANAKYA ${c}.${v.n}`, label: `Chanakya Niti ${c}.${v.n}`, href: `/chanakya/${c}#v${v.n}`, original: v.sa,
    text: `Chanakya Niti, chapter ${c}, verse ${v.n}. Meaning: ${v.en}${v.era ? " (This verse reflects the social views of its era; if you use it, say so and do not present it as advice for today.)" : ""}`,
  }));
}

/**
 * Today's Chanakya Niti verse: the same rule as the app (chanakyaOfDayProvider), so both show the same verse on the
 * same India date. Verses marked as reflecting their era's views are left out (287 verses).
 */
export function chanakyaOfTheDay(date = new Date()): { chapter: number; verse: ChanakyaVerse } {
  const pool = CHANAKYA.flatMap((c) => c.verses.filter((v) => !v.era && v.en).map((verse) => ({ chapter: c.n, verse })));
  return pool[dailyIndex(istDayNumber(date), pool.length, 5)];
}
