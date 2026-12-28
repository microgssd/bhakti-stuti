/**
 * Chalisa, aarti and stotra texts ("path"): the 12 chalisas and aartis checked line by line (data/chalisa-aarti.json),
 * Om Jai Jagdish Hare and the vrat stotras (data/vrat-stotras.json, same texts as the app), and the Hanuman Chalisa,
 * which keeps its own page with meanings at /chalisa.
 */
import type { Lang } from "./i18n";
import ca from "@/data/chalisa-aarti.json";
import st from "@/data/vrat-stotras.json";

type T3 = Record<Lang, string>;
export type Script = "deva" | "beng" | "latn";
export type PathSection = { kind: "doha" | "chaupai" | "soratha" | "refrain" | "stanza" | "stuti" | "verses"; deva: string[]; beng: string[]; latn: string[] };
export type PathKind = "chalisa" | "aarti" | "stotra";
export type Deity = "hanuman" | "shiva" | "devi" | "krishna" | "ganesha" | "ram" | "lakshmi" | "vishnu" | "shani" | "other";
export type PathText = {
  id: string; kind: PathKind; deity: Deity; title: T3; by?: T3 | null; source?: T3; lang: "hi" | "sa";
  youtube?: string | null; related: string[]; sections: PathSection[]; lines: number; href?: string;
};

type Raw = { labels: Record<string, T3>; items: Omit<PathText, "lang">[] };
const C = ca as unknown as Raw;
type Stotra = { id: string; lang: "sa" | "hi"; title: T3; source: T3; lines: Record<Script, string[]> };
const S = st as unknown as { stotras: Record<string, Stotra>; byVrat: Record<string, string[]> };

export const SECTION_LABELS = C.labels;

const STOTRA_DEITY: Record<string, Deity> = {
  "mahalakshmi-ashtakam": "lakshmi", "dasharatha-shani-stotra": "shani", "shiva-panchakshara": "shiva",
  "sankatanashana-ganesha": "ganesha", "shitalashtakam": "devi", "manasa-dvadasha-nama": "devi", "devi-stuti": "devi",
  "vishnu-dhyana": "vishnu", "om-jai-jagdish-hare": "vishnu",
};
const vratsFor = (id: string) => Object.entries(S.byVrat).filter(([, ids]) => ids.includes(id)).map(([v]) => v);

const fromStotra = (s: Stotra): PathText => ({
  id: s.id, kind: s.id === "om-jai-jagdish-hare" ? "aarti" : "stotra", deity: STOTRA_DEITY[s.id] ?? "other",
  title: Object.fromEntries(Object.entries(s.title).map(([k, v]) => [k, v.replace(/\s*\((aarti|आरती|আরতি)\)$/i, "")])) as T3,
  source: s.source, lang: s.lang, related: vratsFor(s.id),
  youtube: s.id === "om-jai-jagdish-hare" ? "NE3SWh9_vR4" : null,
  sections: [{ kind: "verses", ...s.lines }], lines: s.lines.deva.length,
});

const HANUMAN_CHALISA: PathText = {
  id: "hanuman-chalisa", kind: "chalisa", deity: "hanuman", lang: "hi", href: "/chalisa", related: ["mangalvar", "shanivar"],
  title: { en: "Shri Hanuman Chalisa", hi: "श्री हनुमान चालीसा", bn: "শ্রী হনুমান চালিশা" },
  by: { en: "Goswami Tulsidas", hi: "गोस्वामी तुलसीदास", bn: "গোস্বামী তুলসীদাস" }, sections: [], lines: 86,
};

export const PATH_TEXTS: PathText[] = [
  HANUMAN_CHALISA,
  ...C.items.map((i) => ({ ...i, lang: "hi" as const })),
  ...Object.values(S.stotras).map(fromStotra),
];
const BY_ID = new Map(PATH_TEXTS.map((t) => [t.id, t]));
export const pathText = (id: unknown) => (typeof id === "string" ? BY_ID.get(id) : undefined);
export const pathHref = (t: PathText) => t.href ?? `/path/${t.id}`;
export const PATH_IDS = PATH_TEXTS.filter((t) => !t.href).map((t) => t.id);
export const pathForVrat = (vrat: string) => PATH_TEXTS.filter((t) => t.related.includes(vrat));

export const DEITIES: { id: Deity; name: T3 }[] = [
  { id: "hanuman", name: { en: "Hanuman", hi: "हनुमान", bn: "হনুমান" } },
  { id: "shiva", name: { en: "Shiva", hi: "शिव", bn: "শিব" } },
  { id: "devi", name: { en: "Devi", hi: "देवी", bn: "দেবী" } },
  { id: "krishna", name: { en: "Krishna", hi: "कृष्ण", bn: "কৃষ্ণ" } },
  { id: "ganesha", name: { en: "Ganesha", hi: "गणेश", bn: "গণেশ" } },
  { id: "ram", name: { en: "Ram", hi: "राम", bn: "রাম" } },
  { id: "lakshmi", name: { en: "Lakshmi", hi: "लक्ष्मी", bn: "লক্ষ্মী" } },
  { id: "vishnu", name: { en: "Vishnu", hi: "विष्णु", bn: "বিষ্ণু" } },
  { id: "shani", name: { en: "Shani", hi: "शनि", bn: "শনি" } },
];

/* ---------- Shree AI: find a text the question names, and hand the model its real words ---------- */
const KEYS: Record<string, RegExp> = {
  "shiv-chalisa": /shi?va?\s*chali?sa|शिव\s*चालीसा|শিব\s*চালি?শা/i,
  "durga-chalisa": /durga\s*chali?sa|दुर्गा\s*चालीसा|দুর্গা\s*চালি?শা/i,
  "krishna-chalisa": /krishna?\s*chali?sa|कृष्ण\s*चालीसा|কৃষ্ণ\s*চালি?শা/i,
  "ganesh-chalisa": /gane(?:sh|sha)\s*chali?sa|गणेश\s*चालीसा|গণেশ\s*চালি?শা/i,
  "ram-chalisa": /\bram[a]?\s*chali?sa|राम\s*चालीसा|রাম\s*চালি?শা/i,
  "lakshmi-chalisa": /la(?:k|x)shmi\s*chali?sa|लक्ष्मी\s*चालीसा|লক্ষ্মী\s*চালি?শা/i,
  "ambe-aarti": /ambe\s*gauri|अम्बे\s*गौरी|অম্বে\s*গৌরী|durga\s*aarti|दुर्गा\s*(?:जी\s*की\s*)?आरती/i,
  "shiv-aarti": /shiv\s*omkara|शिव\s*ओंकारा|শিব\s*ও[ঙং]কারা|shiv\s*aarti|शिव\s*(?:जी\s*की\s*)?आरती/i,
  "hanuman-aarti": /hanuman\s*lala|हनुमान\s*लला|হনুমান\s*ললা|hanuman\s*aarti|हनुमान\s*(?:जी\s*की\s*)?आरती/i,
  "ganesh-aarti": /ganesh\s*deva|गणेश\s*देवा|গণেশ\s*দেবা|ganesh\s*aarti|गणेश\s*(?:जी\s*की\s*)?आरती/i,
  "kunj-bihari-aarti": /kunj\s*bihari|कुंज\s*बिहारी|কুঞ্জ\s*বিহারী|krishna\s*aarti|कृष्ण\s*(?:जी\s*की\s*)?आरती/i,
  "lakshmi-aarti": /la(?:k|x)shmi\s*mata|लक्ष्मी\s*माता|লক্ষ্মী\s*মাতা|la(?:k|x)shmi\s*aarti|लक्ष्मी\s*(?:जी\s*की\s*)?आरती/i,
  "om-jai-jagdish-hare": /jagdish|जगदीश|জগদীশ/i,
  "mahalakshmi-ashtakam": /mahala(?:k|x)shmi\s*ashtak|महालक्ष्म्यष्टक|মহালক্ষ্ম্যষ্টক/i,
  "dasharatha-shani-stotra": /shani\s*stot|शनि\s*स्तोत्र|শনি\s*স্তোত্র/i,
  "shiva-panchakshara": /panchakshar|पञ्चाक्षर|पंचाक्षर|পঞ্চাক্ষর/i,
  "bajrang-baan": /bajrang\s*baa?n|बजरंग\s*बाण|বজরং\s*বাণ/i,
};

/** Sources for the texts a question names, e.g. "Shiv Chalisa" or "लक्ष्मी जी की आरती". */
export function pathSourcesFor(question: string) {
  return Object.entries(KEYS).filter(([, re]) => re.test(question)).slice(0, 2).map(([id]) => pathSource(id)).filter(Boolean);
}

export function pathSource(id: string) {
  const t = pathText(id);
  if (!t || t.href) return null;
  const deva = t.sections.flatMap((s) => s.deva);
  const latn = t.sections.flatMap((s) => s.latn);
  const by = t.by ? ` by ${t.by.en}` : "";
  return {
    cite: `PATH ${t.id.replace(/-/g, ".")}`,
    label: `${t.title.en}${by}`,
    href: pathHref(t),
    original: deva.join("\n").slice(0, 4000),
    text: `${t.title.en} (${t.kind}${by}), the full text as printed on Bhakti-Stuti, in its original ${t.lang === "sa" ? "Sanskrit" : "Hindi"} words. ` +
      `Roman transliteration: ${latn.join(" ").slice(0, 2200)}`,
  };
}

/** Chalisa and aarti recited at each festival (festival kit / vidhi slug → text ids). */
const FESTIVAL_PATH: Record<string, string[]> = {
  "kojagari-lakshmi": ["lakshmi-aarti", "lakshmi-chalisa", "mahalakshmi-ashtakam"],
  "diwali-lakshmi-ganesh": ["lakshmi-aarti", "ganesh-aarti", "lakshmi-chalisa"],
  dhanteras: ["lakshmi-aarti", "lakshmi-chalisa"],
  "navratri-ghatasthapana": ["ambe-aarti", "durga-chalisa"],
  "chaitra-navratri": ["ambe-aarti", "durga-chalisa"],
  "durga-puja": ["ambe-aarti", "durga-chalisa"],
  vijayadashami: ["ambe-aarti", "durga-chalisa"],
  "kali-puja": ["ambe-aarti", "durga-chalisa"],
  "ganesh-chaturthi": ["ganesh-aarti", "ganesh-chalisa"],
  janmashtami: ["kunj-bihari-aarti", "krishna-chalisa"],
  govardhan: ["kunj-bihari-aarti", "krishna-chalisa"],
  "maha-shivratri": ["shiv-aarti", "shiv-chalisa", "shiva-panchakshara"],
  "hartalika-teej": ["shiv-aarti", "shiv-chalisa"],
  "ram-navami": ["ram-chalisa", "hanuman-chalisa"],
  "hanuman-jayanti": ["hanuman-chalisa", "hanuman-aarti", "bajrang-baan"],
  "tulsi-vivah": ["om-jai-jagdish-hare"],
  "daily-puja": ["om-jai-jagdish-hare", "ambe-aarti", "hanuman-chalisa", "ganesh-aarti"],
};
export const pathForFestival = (slug: string) => (FESTIVAL_PATH[slug] ?? []).map((id) => BY_ID.get(id)).filter((t): t is PathText => !!t);
