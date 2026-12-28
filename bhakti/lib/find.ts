import { CHANAKYA } from "./chanakya";
import { gitaChapterNames, gitaChapters, kandas, parvas, playlists, verseMeaning, gitaVerse } from "./content";
import { KITS } from "./festival-kits";
import { num, type Lang } from "./i18n";
import { PUJA } from "./utsav-text";
import { MENU, type MenuIcon } from "./i18n-menu";
import { listStories } from "./katha";
import { PATH_TEXTS, pathHref } from "./path-texts";
import { directGitaRefs, search } from "./search";
import { VIDHIS } from "./vidhi";
import { ALL_VRATS } from "./vrats-all";
import { PURANAS } from "./puranas";
import { SHOW } from "./switches";
/** The menu's search box: pages, chapters, stories, pujas and vrats by name, then a few verses by meaning. */
export type Found = { href: string; icon: MenuIcon; title: string; sub: string };
type Entry = { href: string; icon: MenuIcon; names: Record<Lang, string>; kind: Record<Lang, string>; more?: string };

const K = (en: string, hi: string, bn: string) => ({ en, hi, bn });
const KIND = {
  page: K("Page", "पेज", "পাতা"), gita: K("Gita chapter", "गीता अध्याय", "গীতার অধ্যায়"), ram: K("Ramayana", "रामायण", "রামায়ণ"), mbh: K("Mahabharata", "महाभारत", "মহাভারত"),
  katha: K("History", "इतिहास", "ইতিহাস"), path: K("Chalisa, aarti and stotra", "चालीसा, आरती व स्तोत्र", "চালিশা, আরতি ও স্তোত্র"), vidhi: K("Puja vidhi", "पूजा विधि", "পূজা বিধি"),
  puran: K("Purana", "पुराण", "পুরাণ"), vrat: K("Vrat", "व्रत", "ব্রত"), fest: K("Festival", "पर्व", "উৎসব"), niti: K("Chanakya Niti", "चाणक्य नीति", "চাণক্য নীতি"), bhajan: K("Bhajans", "भजन", "ভজন"),
};
const all = (o: { en: string; hi?: string; bn?: string }) => ({ en: o.en, hi: o.hi || o.en, bn: o.bn || o.en });
const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").replace(/sh/g, "s").replace(/aa/g, "a").replace(/ee/g, "i").replace(/oo/g, "u").replace(/v/g, "w").trim();

let fixed: Entry[] | null = null;
function fixedEntries(): Entry[] {
  return (fixed ??= [
    ...MENU.flatMap((g) => g.items.map((i) => ({ href: `/${i.slug}`, icon: i.icon, names: i.label, kind: i.sub }))),
    ...gitaChapters().map((c) => ({ href: `/gita/${c.n}`, icon: "book" as const, names: { en: `${c.n}. ${c.en}`, hi: `${num(c.n, "hi")}. ${c.sa}`, bn: `${num(c.n, "bn")}. ${gitaChapterNames(c.n).bn || c.sa}` }, kind: KIND.gita, more: `gita chapter ${c.n} ${c.translit} ${c.hi ?? ""} ${c.bn ?? ""}` })),
    ...kandas().map((k) => ({ href: `/ramayana/${k.slug}`, icon: "bow" as const, names: { en: k.en, hi: k.hi || k.sa, bn: k.bn || k.en }, kind: KIND.ram, more: "ramayana" })),
    ...parvas().map((p) => ({ href: `/mahabharata/${p.slug}`, icon: "chariot" as const, names: { en: p.en, hi: p.hi || p.sa, bn: p.bn || p.en }, kind: KIND.mbh, more: "mahabharata" })),
    ...CHANAKYA.map((c) => ({ href: `/chanakya/${c.n}`, icon: "niti" as const, names: K(`Chanakya Niti, chapter ${c.n}`, `चाणक्य नीति, अध्याय ${num(c.n, "hi")}`, `চাণক্য নীতি, অধ্যায় ${num(c.n, "bn")}`), kind: KIND.niti })),
    ...PATH_TEXTS.map((p) => ({ href: pathHref(p), icon: "diya" as const, names: all(p.title), kind: KIND.path })),
    { href: "/katha/puranas", icon: "scroll" as const, names: K("The 18 Puranas", "अठारह पुराण", "আঠারো পুরাণ"), kind: KIND.puran, more: "puran purana puranas eighteen mahapurana पुराण পুরাণ" },
    ...PURANAS.map((p) => ({ href: `/katha/puranas/${p.id}`, icon: "scroll" as const, names: p.name, kind: KIND.puran, more: "puran purana" + (p.id === "bhagavata" ? " bhagwat bhagavatam srimad" : "") })),
    ...VIDHIS.map((v) => ({ href: `/vidhi/${v.slug}`, icon: "bell" as const, names: K(...v.name), kind: KIND.vidhi })),
    ...ALL_VRATS.map((v) => ({ href: `/vrat/${v.slug}`, icon: "moon" as const, names: all(v.name), kind: KIND.vrat })),
    ...Object.entries(PUJA).filter(([, p]) => p.about.en).map(([id, p]) => ({ href: `/timings#p-${id}`, icon: "lamp" as const, names: p.name, kind: KIND.fest, more: id === "durga" ? "sandhi puja maha ashtami navami saptami shashthi সন্ধিপূজা মহাষ্টমী महाअष्टमी संधि पूजा" : `${id} timing` })),
    { href: "/timings?show=moon", icon: "moon" as const, names: K("Purnima and Amavasya timings", "पूर्णिमा और अमावस्या का समय", "পূর্ণিমা ও অমাবস্যার সময়"), kind: KIND.fest, more: "full moon new moon poornima amavas purnima amavasya" },
    ...KITS.filter((k) => !k.hasVidhi).map((k) => ({ href: "/festivals", icon: "lamp" as const, names: K(...k.v.name), kind: KIND.fest })),
    ...(SHOW.youtube ? playlists() : []).map((p) => ({ href: "/bhajan", icon: "music" as const, names: all(p.title), kind: KIND.bhajan })),
  ]);
}

export async function find(raw: string, lang: Lang): Promise<{ items: Found[]; verses: Found[] }> {
  const q = norm(raw);
  if (q.length < 2) return { items: [], verses: [] };
  const words = q.split(" ");
  const stories = await listStories().catch(() => []);
  const list: Entry[] = [...fixedEntries(), ...stories.map((s) => ({ href: `/katha/${s.slug}`, icon: "scroll" as const, names: all(s.title), kind: KIND.katha }))];
  const scored: { e: Entry; s: number; i: number }[] = [];
  list.forEach((e, i) => {
    const names = Object.values(e.names).map(norm), hay = `${names.join(" ")} ${norm(e.more ?? "")}`;
    if (!words.every((w) => hay.includes(w))) return;
    const s = names.some((n) => n === q) ? 5 : names.some((n) => n.startsWith(q)) ? 4 : names.some((n) => ` ${n}`.includes(` ${q}`)) ? 3 : words.every((w) => ` ${hay}`.includes(` ${w}`)) ? 2 : 1;
    scored.push({ e, s, i });
  });
  scored.sort((a, b) => b.s - a.s || a.i - b.i);
  const seen = new Set<string>();
  const items = scored.filter(({ e }) => !seen.has(e.names.en) && seen.add(e.names.en)).slice(0, 7).map(({ e }) => ({ href: e.href, icon: e.icon, title: e.names[lang], sub: e.kind[lang] }));

  // "2.47" goes straight to the verse; longer words also look inside the Gita and Chanakya Niti.
  const refs = directGitaRefs(raw);
  const cites = [...refs, ...(!refs.length && raw.trim().length >= 4 ? [...search(raw, [], "gita").slice(0, 3), ...search(raw, [], "chanakya").slice(0, 2)].map((s) => s.cite) : [])];
  const cut = (s: string) => (s.length > 90 ? `${s.slice(0, 88).replace(/\s+\S*$/, "")}…` : s);
  const verses: Found[] = [];
  for (const c of [...new Set(cites)]) {
    const [kind, ref] = c.split(" "), [ch, v] = (ref ?? "").split(".").map(Number);
    if (kind === "BG") {
      const g = gitaVerse(ch, v);
      if (g) verses.push({ href: `/gita/${ch}/${v}`, icon: "book", title: `${K("Gita", "गीता", "গীতা")[lang]} ${num(ch, lang)}.${num(v, lang)}`, sub: cut(verseMeaning(g, lang).text) });
    } else if (kind === "CHANAKYA") {
      const g = CHANAKYA.find((x) => x.n === ch)?.verses.find((x) => x.n === v);
      if (g) verses.push({ href: `/chanakya/${ch}#v${v}`, icon: "niti", title: `${KIND.niti[lang]} ${num(ch, lang)}.${num(v, lang)}`, sub: cut(g[lang] || g.en) });
    }
  }
  return { items, verses };
}
