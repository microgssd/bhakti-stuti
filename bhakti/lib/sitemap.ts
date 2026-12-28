/**
 * Every public page, grouped into sitemap files. Each entry is the path after the language ("/gita/2/47");
 * the sitemap lists it once per language with hreflang links to the other two.
 */
import { CHANAKYA } from "./chanakya";
import { dutt, gitaChapter, gitaChapters, kandas, manas, parvas, valmikiSa } from "./content";
import { PATH_IDS } from "./path-texts";
import { ALL_VRAT_SLUGS } from "./vrats-all";
import { VIDHIS } from "./vidhi";
import { PURANAS } from "./puranas";
import { SHOW } from "./switches";
export type SitemapEntry = { rest: string; priority: number; changefreq: "daily" | "weekly" | "monthly" | "yearly" };

/** Sitemap file names, in the order the index lists them. Ramayana and Mahabharata are split by book to stay small. */
export const SITEMAP_FILES = ["pages", "gita", "scriptures", "ramayana", "mahabharata"] as const;
export type SitemapFile = (typeof SITEMAP_FILES)[number];

const E = (rest: string, priority: number, changefreq: SitemapEntry["changefreq"] = "monthly"): SitemapEntry => ({ rest, priority, changefreq });

export function sitemapEntries(file: SitemapFile): SitemapEntry[] {
  switch (file) {
    case "pages":
      return [
        E("", 1, "daily"),
        ...["/gita", "/ramayana", "/mahabharata", "/chanakya"].map((p) => E(p, 0.9, "weekly")),
        ...["/calendar", "/timings", "/festivals", "/vrat"].map((p) => E(p, 0.9, "daily")),
        ...["/katha", "/path", "/chalisa", ...(SHOW.youtube ? ["/bhajan"] : []), "/vidhi", "/japa", "/vastu", "/ask"].map((p) => E(p, 0.8, "weekly")),
        ...["/pariksha", "/shop", ...(SHOW.seva ? ["/seva"] : []), ...(SHOW.membership ? ["/membership"] : []), "/app", "/learn"].map((p) => E(p, 0.6, "monthly")),
        E("/privacy", 0.2, "yearly"),
      ];
    case "gita":
      return gitaChapters().flatMap((c) => [E(`/gita/${c.n}`, 0.9), ...gitaChapter(c.n).map((v) => E(`/gita/${c.n}/${v.verse}`, 0.8))]);
    case "scriptures":
      return [
        ...CHANAKYA.map((c) => E(`/chanakya/${c.n}`, 0.8)),
        ...PATH_IDS.map((id) => E(`/path/${id}`, 0.8)),
        ...ALL_VRAT_SLUGS.map((s) => E(`/vrat/${s}`, 0.8, "weekly")),
        ...VIDHIS.map((v) => E(`/vidhi/${v.slug}`, 0.7)),
        E("/katha/puranas", 0.9, "weekly"),
        ...PURANAS.map((p) => E(`/katha/puranas/${p.id}`, 0.8)),
      ];
    case "ramayana":
      return kandas().flatMap((k) => [
        E(`/ramayana/${k.slug}`, 0.8),
        ...k.cantoNumbers.map((n) => E(`/ramayana/${k.slug}/${n}`, 0.6)),
        ...(valmikiSa(k.slug)?.sargas ?? []).map((s) => E(`/ramayana/${k.slug}/sarga/${s.n}`, 0.6)),
        ...(manas(k.slug)?.sections ?? []).map((s) => E(`/ramayana/${k.slug}/manas/${s.n}`, 0.6)),
        ...(dutt(k.slug)?.sections ?? []).map((s) => E(`/ramayana/${k.slug}/dutt/${s.n}`, 0.6)),
      ]);
    case "mahabharata":
      return parvas().flatMap((p) => [E(`/mahabharata/${p.slug}`, 0.8), ...Array.from({ length: p.sections }, (_, i) => E(`/mahabharata/${p.slug}/${i + 1}`, 0.5))]);
  }
}
