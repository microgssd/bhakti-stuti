import { createHash } from "node:crypto";
import { authEnabled, supabaseAdmin } from "./supabase/server";

/**
 * Saved Shree AI answers, so a question many people ask is answered at once and costs nothing the second time.
 * Only first questions of a chat, only when the wording is exactly the same, and only for 30 days.
 * The question itself is never stored, just a fingerprint of it, and questions that look personal are left out.
 */
const DAYS = 30;
/** Change this when the prompt or the choice of sources changes, so old answers are not reused. */
const VERSION = "3";

export type SavedAnswer = { sources: unknown[]; text: string; next: string[] };

export const answerKey = (model: string, lang: string, refs: string[], question: string) =>
  createHash("sha256").update([VERSION, model, lang, refs.join(","), question.trim().toLowerCase().replace(/\s+/g, " ").replace(/[?？।!. ]+$/u, "")].join("|")).digest("hex");

export function mayShare(question: string): boolean {
  if (question.length > 140 || /@|https?:|\d{4,}/.test(question)) return false;
  return !/\b(my name|i am|i'm|my (wife|husband|son|daughter|mother|father|boss|friend|doctor|marriage|job|health))\b|मेरा नाम|मेरी पत्नी|मेरे पति|मेरा बेटा|मेरी बेटी|আমার নাম|আমার স্ত্রী|আমার স্বামী|আমার ছেলে|আমার মেয়ে/i.test(question);
}

export async function savedAnswer(key: string): Promise<SavedAnswer | null> {
  if (!authEnabled()) return null;
  try {
    const since = new Date(Date.now() - DAYS * 86400_000).toISOString();
    const { data } = await supabaseAdmin().from("ai_answers").select("sources, body, next").eq("k", key).gte("created_at", since).abortSignal(AbortSignal.timeout(1500)).maybeSingle();
    return data?.body ? { sources: data.sources ?? [], text: data.body, next: data.next ?? [] } : null;
  } catch { return null; }
}

export async function saveAnswer(key: string, lang: string, a: SavedAnswer) {
  if (!authEnabled()) return;
  try {
    await supabaseAdmin().from("ai_answers").upsert({ k: key, lang, sources: a.sources, body: a.text, next: a.next, created_at: new Date().toISOString() }).abortSignal(AbortSignal.timeout(2500));
  } catch (e) { console.warn("shree ai: answer not saved:", String(e).slice(0, 120)); }
}
