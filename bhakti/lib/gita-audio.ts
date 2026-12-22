/**
 * Recorded Gita audio (one MP3 per shloka: Sanskrit first, then the Hindi meaning).
 * The files sit in the private `audio` bucket. /api/audio/listen counts each shloka and hands out a short-lived
 * link; /api/audio/gita gives the list of recordings (ready.json, uploaded last, so players stay hidden until then).
 */
export const AUDIO_BUCKET = "audio";
export const GITA_AUDIO_DIR = "gita-hi-v1";
export const AUDIO_PATH = /^gita-hi-v[0-9]{1,3}\/(?:ready\.json|(?:[1-9]|1[0-8])\/[1-9][0-9]?\.mp3)$/;
export const AUDIO_FILE_MAX = 2 * 1024 * 1024;

/** Different shlokas a person can listen to in one India day. */
export const FREE_LISTENS = 5;
export const MEMBER_LISTENS = 20;

/** `t` maps "chapter.verse" to [second the Hindi meaning starts, total seconds]. */
export type GitaAudioManifest = { v: number; count: number; t: Record<string, [number, number]> };
