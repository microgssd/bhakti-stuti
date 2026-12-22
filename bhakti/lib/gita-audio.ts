/**
 * Recorded Gita audio (one MP3 per shloka: Sanskrit first, then the Hindi meaning).
 * Files sit in the public `audio` bucket; ready.json is uploaded last, so players stay hidden until every file is there.
 */
export const AUDIO_BUCKET = "audio";
export const GITA_AUDIO_DIR = "gita-hi-v1";
export const AUDIO_PATH = /^gita-hi-v[0-9]{1,3}\/(?:ready\.json|(?:[1-9]|1[0-8])\/[1-9][0-9]?\.mp3)$/;
export const AUDIO_FILE_MAX = 2 * 1024 * 1024;

/** `t` maps "chapter.verse" to [second the Hindi meaning starts, total seconds]. */
export type GitaAudioManifest = { v: number; count: number; t: Record<string, [number, number]> };

const base = () => `${(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "")}/storage/v1/object/public/${AUDIO_BUCKET}/${GITA_AUDIO_DIR}`;
export const gitaAudioUrl = (ref: string) => `${base()}/${ref.replace(".", "/")}.mp3`;
export const gitaManifestUrl = () => `${base()}/ready.json`;
