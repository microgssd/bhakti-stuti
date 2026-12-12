import { unstable_cache } from "next/cache";
import { authEnabled, supabaseAdmin } from "./supabase/server";
import type { Lang } from "./i18n";
import { artUrl, kathaImage } from "./content";

/* Katha: children's stories in EN/HI/BN. Text lives in Supabase (public.katha_stories, server-read only);
 * paintings live in the `art` bucket. Cached for an hour; reseed with `npm run seed:katha`. */

export type T3 = Record<Lang, string>;
export type KathaGroup = "avatars" | "ramayana" | "mahabharata" | "devotees" | "ganesha-krishna";
/** A page: text in 3 languages, and `img` = path in the `art` bucket ("" = no picture; missing = katha/<slug>/NNN.svg). */
export type StoryPage = T3 & { img?: string };
export type Story = { slug: string; grp: KathaGroup; ord: number; age: number; minutes: number; title: T3; summary: T3; lesson: T3; pages: StoryPage[]; published?: boolean };
export type StoryCard = Omit<Story, "pages" | "lesson"> & { cover: { src: string; thumb: string } | null };

export const KATHA_GROUPS: KathaGroup[] = ["avatars", "ramayana", "mahabharata", "devotees", "ganesha-krishna"];
export const KATHA_TAG = "katha";

const load = unstable_cache(async (): Promise<Story[]> => {
  if (!authEnabled()) return [];
  const { data, error } = await supabaseAdmin().from("katha_stories")
    .select("slug, grp, ord, age, minutes, title, summary, lesson, pages").eq("published", true).order("grp").order("ord");
  if (error) { console.error("katha:", error.message); return []; }
  return (data ?? []) as Story[];
}, ["katha-stories-v2"], { revalidate: 3600, tags: [KATHA_TAG] });

export async function listStories(): Promise<StoryCard[]> {
  const all = await load();
  return all.map(({ pages, lesson: _l, ...card }) => ({ ...card, cover: coverOf(card.slug, pages) }))
    .sort((a, b) => KATHA_GROUPS.indexOf(a.grp) - KATHA_GROUPS.indexOf(b.grp) || a.ord - b.ord);
}

export async function getStory(slug: string): Promise<Story | null> {
  return (await load()).find((s) => s.slug === slug) ?? null;
}

export const t3 = (x: T3 | undefined, lang: Lang) => (x ? x[lang] || x.en : "");

/** Admin: every story, hidden ones too, straight from the database (no cache). */
export async function adminStories(): Promise<Story[]> {
  const { data, error } = await supabaseAdmin().from("katha_stories")
    .select("slug, grp, ord, age, minutes, title, summary, lesson, pages, published").order("grp").order("ord");
  if (error) throw new Error(error.message);
  return ((data ?? []) as Story[]).sort((a, b) => KATHA_GROUPS.indexOf(a.grp) - KATHA_GROUPS.indexOf(b.grp) || a.ord - b.ord);
}

/** Path in the art bucket for page index k (0-based), or null when the page has no picture. */
export function pageArtPath(slug: string, page: StoryPage, k: number): string | null {
  if (page.img === "") return null;
  return page.img || `katha/${slug}/${String(k + 1).padStart(3, "0")}.svg`;
}

/** Card picture: page 1's painting (default art has a small webp thumb; uploaded pictures are used as-is). */
export function coverOf(slug: string, pages: StoryPage[]) {
  const first = pages.find((p) => p.img !== "") ;
  if (!first) return null;
  const k = pages.indexOf(first);
  if (first.img) { const u = artUrl(first.img); return { src: u, thumb: u }; }
  const im = kathaImage(slug, k + 1);
  return { src: im.src, thumb: im.thumb };
}

export const pageImageUrl = (slug: string, page: StoryPage, k: number) => {
  const p = pageArtPath(slug, page, k);
  return p ? artUrl(p) : "";
};
