/**
 * Recorded books: one MP3 per verse, Sanskrit first, then the Hindi meaning. They are ordinary public files on
 * Cloudflare Pages (free, no download limit), so anyone can listen as often as they like. Supabase only counts plays.
 *
 * Each book is its own Pages project, because the drag-and-drop upload takes at most 1,000 files:
 *   AUDIO_GITA_URL=https://….pages.dev       (bhakti-gita-audio.zip)
 *   AUDIO_CHANAKYA_URL=https://….pages.dev   (bhakti-chanakya-audio.zip)
 * Until an address is set and its ready.json is found, that book shows no play buttons.
 */
export type AudioBook = "gita" | "chanakya";
export const AUDIO_BOOKS: Record<AudioBook, { env: string; zip: string; count: number }> = {
  gita: { env: "AUDIO_GITA_URL", zip: "bhakti-gita-audio", count: 700 },
  chanakya: { env: "AUDIO_CHANAKYA_URL", zip: "bhakti-chanakya-audio", count: 340 },
};
/** `t` maps "chapter.verse" to [second the Hindi meaning starts, total seconds]; the file is `${base}/${chapter}/${verse}.mp3`. */
export type AudioShelf = { base: string; t: Record<string, [number, number]> };
export type AudioShelves = Record<AudioBook, AudioShelf | null>;

/** One id for both books, as stored with the plays: "2.47" is the Gita, "c1.5" Chanakya Niti. */
export const audioId = (book: AudioBook, ref: string) => (book === "chanakya" ? `c${ref}` : ref);
export const readAudioId = (id: string): { book: AudioBook; ref: string } => (id[0] === "c" ? { book: "chanakya", ref: id.slice(1) } : { book: "gita", ref: id });

/** "bhakti-gita.pages.dev", with or without https:// and a trailing slash. */
function origin(book: AudioBook) {
  const raw = (process.env[AUDIO_BOOKS[book].env] ?? "").trim();
  if (!raw) return null;
  try {
    const u = new URL(/^https?:\/\//.test(raw) ? raw : `https://${raw}`);
    if (u.protocol !== "https:" && u.hostname !== "localhost") return null;
    return u.origin + u.pathname.replace(/\/(ready\.json)?$/, "");
  } catch { return null; }
}

const kept = new Map<AudioBook, { at: number; shelf: AudioShelf }>();

/** Where the book is, or why it was not found (for Admin → Audio). */
export async function findShelf(book: AudioBook): Promise<{ shelf: AudioShelf | null; problem?: string }> {
  const have = kept.get(book);
  if (have && Date.now() - have.at < 300_000) return { shelf: have.shelf };
  const at = origin(book);
  if (!at) return { shelf: null, problem: process.env[AUDIO_BOOKS[book].env]?.trim() ? "The address is not a web address." : "The address is not set in Vercel yet." };
  // If the zip was unpacked first and the folder dropped in, its name may be part of the address.
  for (const base of [at, `${at}/${AUDIO_BOOKS[book].zip}`]) {
    try {
      const r = await fetch(`${base}/ready.json`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      const j = r.ok ? ((await r.json().catch(() => null)) as { book?: string; t?: AudioShelf["t"] } | null) : null;
      if (!j?.t) continue;
      if (j.book && j.book !== book) return { shelf: null, problem: `This address holds the other book (${j.book}). The two addresses are swapped.` };
      const shelf = { base, t: j.t };
      kept.set(book, { at: Date.now(), shelf });
      return { shelf };
    } catch {}
  }
  // A short outage at Cloudflare must not take the buttons away.
  return have ? { shelf: have.shelf } : { shelf: null, problem: "No recordings were found at this address." };
}

export async function audioShelves(): Promise<AudioShelves> {
  const [gita, chanakya] = await Promise.all([findShelf("gita"), findShelf("chanakya")]);
  return { gita: gita.shelf, chanakya: chanakya.shelf };
}
