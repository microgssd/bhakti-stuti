import type { Lang } from "./i18n";
import { vidhiBySlug } from "./vidhi";
import { L } from "./vidhi/types";

/** Link and label for a stored reading item id. */
export function itemLink(item: string, lang: Lang): { href: string; label: string } | null {
  const [kind, a, b] = item.split(":");
  const G = lang === "hi" ? "गीता" : lang === "bn" ? "গীতা" : "Gita";
  const R = lang === "hi" ? "रामायण" : lang === "bn" ? "রামায়ণ" : "Ramayana";
  if (kind === "gita") {
    if (a.startsWith("ch")) return { href: `/${lang}/gita/${a.slice(2)}`, label: `${G} ${a.slice(2)}` };
    const [c, v] = a.split(".");
    return { href: `/${lang}/gita/${c}/${v}`, label: `${G} ${a}` };
  }
  if (kind === "vidhi") { const v = vidhiBySlug(a); return v ? { href: `/${lang}/vidhi/${a}`, label: `🪔 ${L(v.name, lang)}` } : null; }
  if (!a || !b) return null;
  const k = a.charAt(0).toUpperCase() + a.slice(1);
  if (kind === "ram") return { href: `/${lang}/ramayana/${a}/${b}`, label: `${R} · ${k} ${b}` };
  if (kind === "sa") return { href: `/${lang}/ramayana/${a}/sarga/${b}`, label: `${R} (Valmiki) · ${k} ${b}` };
  if (kind === "manas") return { href: `/${lang}/ramayana/${a}/manas/${b}`, label: `${R} (Manas) · ${k} ${b}` };
  if (kind === "dutt") return { href: `/${lang}/ramayana/${a}/dutt/${b}`, label: `${R} (Dutt) · ${k} ${b}` };
  if (kind === "kb") return { href: `/${lang}/ramayana/${a}?ed=kb&s=${b}`, label: `${R} (Krittibas) · ${k} ${b}` };
  return null;
}
