import { supabaseAdmin } from "./supabase/server";
import { AUDIO_BUCKET, AUDIO_FILE_MAX, GITA_AUDIO_DIR, type GitaAudioManifest } from "./gita-audio";

const LINK_DAYS = 2;
let locked = false;
/**
 * The bucket was public in v40/v41. The daily count only means something when files need a link, so the first
 * request of this version closes it.
 */
export async function lockAudio() {
  if (locked) return;
  const s = supabaseAdmin().storage;
  const { data } = await s.getBucket(AUDIO_BUCKET);
  if (data?.public) await s.updateBucket(AUDIO_BUCKET, { public: false, fileSizeLimit: AUDIO_FILE_MAX, allowedMimeTypes: ["audio/mpeg", "application/json"] });
  locked = Boolean(data);
}

let kept: { at: number; m: GitaAudioManifest } | null = null;
export async function gitaManifest(): Promise<GitaAudioManifest | null> {
  if (kept && Date.now() - kept.at < 300_000) return kept.m;
  const { data } = await supabaseAdmin().storage.from(AUDIO_BUCKET).download(`${GITA_AUDIO_DIR}/ready.json`);
  if (!data) return null;
  const m = JSON.parse(await data.text()) as GitaAudioManifest;
  if (!m?.t) return null;
  kept = { at: Date.now(), m };
  return m;
}

/** One link per shloka, shared by everyone for a day, so Supabase's cache can serve repeat plays. */
export async function audioLink(ref: string): Promise<string | null> {
  const db = supabaseAdmin();
  const { data: have } = await db.from("audio_links").select("url, expires_at").eq("ref", ref).maybeSingle();
  if (have && new Date(have.expires_at).getTime() - Date.now() > 86400_000) return have.url as string;
  const { data } = await db.storage.from(AUDIO_BUCKET).createSignedUrl(`${GITA_AUDIO_DIR}/${ref.replace(".", "/")}.mp3`, LINK_DAYS * 86400);
  if (!data?.signedUrl) return null;
  await db.from("audio_links").upsert({ ref, url: data.signedUrl, expires_at: new Date(Date.now() + LINK_DAYS * 86400_000).toISOString() });
  return data.signedUrl;
}
