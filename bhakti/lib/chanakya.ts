import data from "@/data/chanakya.json";

export type ChanakyaVerse = { n: number; sa: string; beng: string; latn: string; en: string; hi: string; bn: string; era?: boolean };
export type ChanakyaChapter = { n: number; verses: ChanakyaVerse[] };

export const CHANAKYA: ChanakyaChapter[] = (data as { chapters: ChanakyaChapter[] }).chapters;
export const chanakyaChapter = (n: number) => CHANAKYA.find((c) => c.n === n);
export const CHANAKYA_TOTAL = CHANAKYA.reduce((a, c) => a + c.verses.length, 0);

const ASKS = /chanakya|chaanakya|chanakyа|kautilya|चाणक्य|चानक्य|कौटिल्य|চাণক্য|চানক্য|কৌটিল্য/i;
const STOP = new Set("a an the of to in on and or is are be what which who how does do did should one his her its their with for from by as at it this that not no say said says about tell me about chanakya niti verse shloka".split(" "));
const words = (s: string) => s.toLowerCase().replace(/[^a-z\u0900-\u097f\u0980-\u09ff\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

/** Shree AI: when a question names Chanakya, hand over the best-matching verses (up to 5), each citable as CHANAKYA ch.v. */
export function chanakyaSourcesFor(question: string) {
  if (!ASKS.test(question)) return [];
  const ref = question.match(/(\d{1,2})\s*[.:]\s*(\d{1,2})/);
  const all = CHANAKYA.flatMap((c) => c.verses.map((v) => ({ c: c.n, v })));
  if (!all.length) return [];
  let pick = ref ? all.filter((x) => x.c === +ref[1] && x.v.n === +ref[2]) : [];
  if (!pick.length) {
    const q = new Set(words(question));
    pick = all
      .map((x) => ({ x, s: words(`${x.v.en} ${x.v.hi} ${x.v.bn}`).filter((w) => q.has(w)).length }))
      .filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 5).map((r) => r.x);
  }
  if (!pick.length) pick = all.slice(7, 13); // a general question: well-known verses on where to live and true friends
  return pick.map(({ c, v }) => ({
    cite: `CHANAKYA ${c}.${v.n}`,
    label: `Chanakya Niti ${c}.${v.n}`,
    href: `/en/chanakya/${c}#v${v.n}`,
    original: v.sa,
    text: `Chanakya Niti, chapter ${c}, verse ${v.n}. Meaning: ${v.en}${v.era ? " (Note: this verse reflects the social views of its era; present it as historical, not as advice.)" : ""}`,
  }));
}
