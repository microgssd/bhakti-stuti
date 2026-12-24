import fs from "node:fs";
import path from "node:path";
import MiniSearch from "minisearch";
// @ts-expect-error plain ESM module shared with the build script
import { SEARCH_OPTIONS } from "./search-options.mjs";
import { chanakyaChapter } from "./chanakya";
import { gitaChapters, gitaVerse, kanda, kandas, parva, parvas, vastu, chalisa, valmikiSa, manas, sargaMatchesCanto, dutt, duttSectionForSarga } from "./content";

type Hit = { id: string; cite: string; type: string; score: number; l0?: number; l1?: number; p0?: number; p1?: number };

let ms: MiniSearch | null = null;
function index(): MiniSearch {
  if (!ms) {
    const json = fs.readFileSync(path.join(process.cwd(), "data", "search-index.json"), "utf8");
    ms = MiniSearch.loadJSON(json, SEARCH_OPTIONS);
  }
  return ms;
}

export type Source = {
  cite: string; // e.g. "BG 2.47", "RAM 5.15", "MBH 5.33", "VASTU NE", "HC 12"
  label: string; // human label
  href: string; // path without language prefix
  original?: string; // Sanskrit / Awadhi where available
  text: string; // English passage given to the model
};

const QUOTA: Record<string, number> = { gita: 7, ramayana: 3, mahabharata: 3, vastu: 3, chalisa: 2, chanakya: 3 };

/** Short verse texts that should always get a look-in when they match, so long epic passages don't crowd them out. */
const RESERVE: Record<string, number> = { gita: 2, chanakya: 2 };

export function search(query: string, focus: string[] = [], only?: string): Source[] {
  const opts: Parameters<MiniSearch["search"]>[1] = { fuzzy: 0.15, prefix: true, boost: { title: 1.5 }, combineWith: "OR" };
  if (only) opts.filter = (r) => r.type === only;
  const hits = index().search(query, opts) as unknown as Hit[];
  const taken: Record<string, number> = {};
  const seen = new Set<string>();
  const out: Source[] = [];
  const boosted = focus.length ? hits.map((h) => ({ ...h, score: h.score * (focus.includes(h.type) ? 1.6 : 1) })).sort((a, b) => b.score - a.score) : hits;
  const add = (h: Hit) => {
    const s = sourceFor(h.cite, h);
    if (!s) return false;
    seen.add(h.cite);
    taken[h.type] = (taken[h.type] ?? 0) + 1;
    out.push(s);
    return true;
  };
  for (const h of boosted) {
    if (seen.has(h.cite)) continue;
    // A text the question is clearly about gets more room (e.g. "what does Chanakya say about friends?").
    const quota = focus.includes(h.type) ? Math.max(QUOTA[h.type] ?? 2, 7) : QUOTA[h.type] ?? 2;
    if ((taken[h.type] ?? 0) >= quota) continue;
    add(h);
    if (out.length >= 12) break;
  }
  // Keep a little room for the best-matching Gita and Chanakya verses even when epic passages outscore them.
  if (!only) {
    for (const [type, min] of Object.entries(RESERVE)) {
      for (const h of boosted) {
        if ((taken[type] ?? 0) >= min) break;
        if (h.type !== type || seen.has(h.cite)) continue;
        if (out.length >= 12) out.splice(out.findLastIndex((x) => !x.cite.startsWith(type === "gita" ? "BG " : "CHANAKYA ")), 1);
        add(h);
      }
    }
  }
  return out;
}

/** Resolve a citation id (optionally with a chunk range) to its passage. */
export function sourceFor(cite: string, range?: Partial<Hit>): Source | null {
  const [kind, ref] = cite.split(" ");
  if (kind === "BG") {
    const [c, v] = ref.split(".").map(Number);
    const verse = gitaVerse(c, v);
    if (!verse) return null;
    const ch = gitaChapters()[c - 1];
    return { cite, label: `Bhagavad Gita ${c}.${v} · ${ch.translit}`, href: `/gita/${c}/${v}`, original: verse.devanagari, text: verse.en };
  }
  if (kind === "RAM") {
    const [b, n] = ref.split(".").map(Number);
    const k = kandas().find((x) => x.book === b);
    const full = k && kanda(k.slug);
    const canto = full?.cantos.find((x) => x.n === n);
    if (!k || !canto) return null;
    const lines = canto.text.split("\n");
    const text = lines.slice(range?.l0 ?? 0, range?.l1 ?? 40).join(" ");
    return { cite, label: `Ramayana · ${k.en}, Canto ${n}: ${canto.title}`, href: `/ramayana/${k.slug}/${n}`, text };
  }
  if (kind === "DUTT") {
    // Dutt's English prose, one section (chunks of whole paragraphs, like the Mahabharata).
    const [b, n] = ref.split(".").map(Number);
    const k = kandas().find((x) => x.book === b);
    const sec = k && dutt(k.slug)?.sections.find((x) => x.n === n);
    if (!k || !sec) return null;
    const paras = sec.paras.slice(range?.l0 ?? 0, range?.l1 ?? 6).join(" ");
    return { cite, label: `Ramayana (tr. M. N. Dutt) · ${k.en}, Section ${n}: ${sec.title}`, href: `/ramayana/${k.slug}/dutt/${n}`, text: paras.length > 2600 ? paras.slice(0, 2600) + "…" : paras };
  }
  if (kind === "VAL") {
    // Valmiki's Sanskrit, one sarga. Griffith's English is added when its canto numbering matches.
    const [b, n] = ref.split(".").map(Number);
    const k = kandas().find((x) => x.book === b);
    const sarga = k && valmikiSa(k.slug)?.sargas.find((x) => x.n === n);
    if (!k || !sarga) return null;
    const canto = sargaMatchesCanto(k.slug) ? kanda(k.slug)?.cantos.find((x) => x.n === n) : undefined;
    const original = sarga.verses.slice(0, 12).map((v) => v.sa).join("\n");
    const du = duttSectionForSarga(k.slug, n);
    const text = canto
      ? `Griffith's English for this sarga (canto ${n}, "${canto.title}"): ${canto.text.split("\n").slice(0, 60).join(" ")}`
      : du
      ? `Dutt's English prose for this sarga (section ${du.n}, "${du.title}"): ${du.paras.join(" ").slice(0, 2400)}`
      : `Sanskrit sarga of ${sarga.verses.length} shlokas; opening shlokas are given in <original>. Explain from the Sanskrit.`;
    return { cite, label: `Valmiki Ramayana · ${k.en}, Sarga ${n} (Sanskrit)`, href: `/ramayana/${k.slug}/sarga/${n}`, original, text };
  }
  if (kind === "RCM") {
    // Tulsidas's Ramcharitmanas, one doha section (Awadhi).
    const [b, n] = ref.split(".").map(Number);
    const k = kandas().find((x) => x.book === b);
    const m = k && manas(k.slug);
    const sec = m?.sections.find((x) => x.n === n);
    if (!k || !m || !sec) return null;
    const lines = sec.blocks.flatMap((bl) => bl.lines).join("\n");
    return {
      cite, label: `Shri Ramcharitmanas · ${m.title}, Doha ${n}`, href: `/ramayana/${k.slug}/manas/${n}`, original: lines,
      text: `Awadhi verses (chaupai and doha) of Tulsidas's Ramcharitmanas, ${m.title}, doha ${n}. Explain their meaning in simple words.`,
    };
  }
  if (kind === "MBH") {
    const [b, n] = ref.split(".").map(Number);
    const p = parvas().find((x) => x.book === b);
    const full = p && parva(p.slug);
    const sec = full?.sections.find((x) => x.n === n);
    if (!p || !sec) return null;
    const text = sec.paras.slice(range?.p0 ?? 0, range?.p1 ?? 3).join(" ");
    return { cite, label: `Mahabharata · ${p.en}, Section ${n}`, href: `/mahabharata/${p.slug}/${n}`, text: text.length > 2600 ? text.slice(0, 2600) + "…" : text };
  }
  if (kind === "VASTU") {
    const v = vastu();
    const d = v.directions.find((x) => x.code === ref);
    if (d) return { cite, label: `Vastu · ${d.name.en}`, href: `/vastu#${d.code}`, text: `${d.room.en}. ${d.text.en}` };
    const r = v.rooms.find((x) => x.slug === ref);
    if (r) return { cite, label: `Vastu · ${r.name.en}`, href: `/vastu#${r.slug}`, text: r.tips.en.join(" ") };
    return null;
  }
  if (kind === "CHANAKYA") {
    const [c, n] = ref.split(".").map(Number);
    const v = chanakyaChapter(c)?.verses.find((x) => x.n === n);
    if (!v) return null;
    return {
      cite, label: `Chanakya Niti ${c}.${n}`, href: `/chanakya/${c}#v${n}`, original: v.sa,
      text: `Chanakya Niti, chapter ${c}, verse ${n}. Meaning: ${v.en}${v.era ? " (This verse reflects the social views of its era; if you use it, say so and do not present it as advice for today.)" : ""}`,
    };
  }
  if (kind === "HC") {
    const c = chalisa().chaupai.find((x) => x.n === Number(ref));
    if (!c) return null;
    return { cite, label: `Hanuman Chalisa · Chaupai ${c.n}`, href: `/chalisa#c${c.n}`, original: c.text, text: c.en };
  }
  return null;
}

/** Words in English, Hindi and Bangla that mean the question is about Vastu. */
const VASTU_RE = /vaa?stu|pooja|puja|mandir|prayer room|shrine|thakur|kitchen|bed ?room|bathroom|toilet|entrance|main door|study room|\bishan(ya|a)?\b|\b(north|south|east|west)\b|\b(north|south)-?(east|west)|direction|facing|वास्तु|पूजा|मंदिर|रसोई|शयन|शौचालय|बाथरूम|द्वार|दरवाज|दिशा|उत्तर|दक्षिण|पूर्व|पश्चिम|ईशान|বাস্তু|ঠাকুর|পূজা|পুজো|মন্দির|রান্নাঘর|শোবার|বাথরুম|শৌচাগার|দরজা|প্রবেশ|দিক|উত্তর|দক্ষিণ|পূর্ব|পশ্চিম|ঈশান/i;

export function isVastuQuestion(q: string): boolean {
  return VASTU_RE.test(q);
}

/** Every Vastu entry (they are short, so the model can see all of them). */
export function allVastu(): Source[] {
  const v = vastu();
  return [...v.rooms.map((r) => `VASTU ${r.slug}`), ...v.directions.map((d) => `VASTU ${d.code}`)]
    .map((c) => sourceFor(c))
    .filter(Boolean) as Source[];
}

/** Detect direct verse references like "2.47", "BG 2:47", "chapter 2 verse 47". */
export function directGitaRefs(q: string): string[] {
  const refs = new Set<string>();
  const re1 = /(?:^|[^\d.])(\d{1,2})\s*[.:]\s*(\d{1,2})(?![\d.])/g;
  const re2 = /chapter\s*(\d{1,2})\D{1,12}?(?:verse|shloka|sloka)\s*(\d{1,2})/gi;
  for (const re of [re1, re2]) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(q))) {
      const c = Number(m[1]), v = Number(m[2]);
      if (gitaVerse(c, v)) refs.add(`BG ${c}.${v}`);
    }
  }
  return [...refs];
}
