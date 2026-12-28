import raw from "@/data/puranas.json";
import type { T3 } from "./katha";

/* The guide to the Puranas: what each one teaches, its important parts, and which picture stories belong to it.
 * The guide is part of the site; the stories themselves come from the database (added in the admin panel), so a
 * story that is not on the site yet is simply left out. */
export type PuranaTag = "vishnu" | "shiva" | "devi" | "sun";
export type Purana = { id: string; n: number; tags: PuranaTag[]; verses: number; stories: string[]; older: string[]; name: T3; short: T3; intro: T3; events: { at: T3; t: T3 }[] };
export type PuranaTheme = { id: string; name: T3; stories: string[] };
type StoryNote = { purana: string; title: T3; lesson: T3; try: T3 };

const data = raw as unknown as { puranas: Purana[]; stories: Record<string, StoryNote>; themes: PuranaTheme[] };
export const PURANAS = data.puranas;
export const PURANA_THEMES = data.themes;
export const getPurana = (id: string) => PURANAS.find((p) => p.id === id);
/** Lesson and "try today" for the stories told from the Puranas. */
export const storyNote = (slug: string): StoryNote | undefined => (Object.hasOwn(data.stories, slug) ? data.stories[slug] : undefined);
