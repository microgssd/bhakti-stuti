import { unstable_cache } from "next/cache";
import base from "@/data/tutorials.json";
import type { Lang } from "./i18n";
import { authEnabled, supabaseAdmin } from "./supabase/server";
import { SHOW } from "./switches";
/* Tutorial videos (/learn, the home page's app video, and the mobile app). The nine topics and their words come with the
 * site (data/tutorials.json); whatever is saved in Admin > Videos (public.tutorials, server only) takes their place. */

export type T3 = Record<Lang, string>;
export const TUT_GROUPS = ["how", "why", "new"] as const;
export type TutGroup = (typeof TUT_GROUPS)[number];
/** `videos` holds YouTube ids; an empty one means that language has no video yet. */
export type Tutorial = { id: string; grp: TutGroup; title: T3; about: T3; steps: T3[]; videos: T3; hidden: boolean; own: boolean };
/** What a page shows, in one language. `film` = the app video that comes with the site. */
export type TutCard = { id: string; grp: TutGroup; title: string; about: string; steps: string[]; img: string | null; yt: string | null; film: string | null };

export const TUT_TAG = "tutorials";
const LANGS: Lang[] = ["en", "hi", "bn"];
const none = (): T3 => ({ en: "", hi: "", bn: "" });
type Row = { id: string; grp: TutGroup; ord: number; title: T3; about: T3; steps: T3[]; videos: Partial<T3>; hidden: boolean };
type Base = Pick<Tutorial, "id" | "grp" | "title" | "about" | "steps">;
export const OWN_IDS = new Set((base as Base[]).map((b) => b.id));

function merge(rows: Row[]): Tutorial[] {
  const by = new Map(rows.map((r) => [r.id, r]));
  const all = (base as Base[]).map((b, i) => {
    const r = by.get(b.id);
    by.delete(b.id);
    return { ord: r?.ord ?? i, t: { ...b, ...(r ? { grp: r.grp, title: r.title, about: r.about, steps: r.steps } : {}), videos: { ...none(), ...r?.videos }, hidden: r?.hidden ?? false, own: true } as Tutorial };
  });
  for (const r of by.values()) all.push({ ord: r.ord, t: { id: r.id, grp: r.grp, title: { ...none(), ...r.title }, about: { ...none(), ...r.about }, steps: r.steps ?? [], videos: { ...none(), ...r.videos }, hidden: r.hidden, own: false } });
  return all.sort((a, b) => TUT_GROUPS.indexOf(a.t.grp) - TUT_GROUPS.indexOf(b.t.grp) || a.ord - b.ord).map((x) => x.t);
}

async function rows(): Promise<Row[]> {
  if (!authEnabled()) return [];
  const { data, error } = await supabaseAdmin().from("tutorials").select("id, grp, ord, title, about, steps, videos, hidden").limit(200);
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Row[];
}

const cached = unstable_cache(rows, ["tutorials-v1"], { revalidate: 3600, tags: [TUT_TAG] });

/** Admin: every topic, hidden ones too, straight from the database. */
export const allTutorials = async () => merge(await rows());

/** Everyone: the topics that have something to show. Database trouble never takes the page down. */
export async function listTutorials(): Promise<Tutorial[]> {
  const r = await cached().catch((e) => { console.error("tutorials:", (e as Error).message); return [] as Row[]; });
  return merge(r).filter((t) => !t.hidden && (t.id === "app" || (!SHOW.youtube && t.id === "offline") || t.steps.length > 0 || LANGS.some((l) => t.videos[l])));
}

const pick = (x: T3, lang: Lang) => x[lang] || x.en || x.hi || x.bn;
export const filmUrl = (lang: Lang) => `/app-film/app-${lang}.mp4`;

/** The reader's own language first. Without one, the app video that comes with the site, or else a video in another language. */
export function cardFor(t: Tutorial, lang: Lang): TutCard {
  const film = t.id === "app" && (!SHOW.youtube || !t.videos[lang]) ? filmUrl(lang) : null;
  const yt = film || !SHOW.youtube ? null : pick(t.videos, lang) || null;
  const img = OWN_IDS.has(t.id) ? `/img/learn/${t.id}-${lang}.webp` : yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : null;
  return { id: t.id, grp: t.grp, title: pick(t.title, lang), about: pick(t.about, lang), steps: t.steps.map((s) => pick(s, lang)).filter(Boolean), img, yt, film };
}

/** The YouTube video for the home page and the app page, or null to keep the one that comes with the site. */
export async function appVideo(lang: Lang): Promise<string | null> {
  const t = (await listTutorials()).find((x) => x.id === "app");
  return SHOW.youtube ? t?.videos[lang] || null : null;
}
