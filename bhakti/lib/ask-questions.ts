import POOL from "./ask-questions.json";
import type { Lang } from "./i18n";

/**
 * Questions Shree AI offers: one about life, one from scripture, one about practice and one story, new every day.
 * The four lists have 15, 14, 13 and 11 questions, so the same set of four comes back only after about 80 years.
 * The app has the same lists (assets/content/ask-questions.json) and the same rule: keep both in step.
 */
const LISTS = [POOL.life, POOL.scripture, POOL.practice, POOL.story] as string[][][];
const COL: Record<Lang, number> = { en: 0, hi: 1, bn: 2 };

/** day: days since 1 Jan 1970 in India. */
export const askOfDay = (day: number, lang: Lang) => LISTS.map((l) => l[day % l.length][COL[lang]]);

/** What the model writes between its answer and the follow-up questions; never shown. */
export const NEXT_MARK = "@@NEXT@@";

/** Splits a stream into the answer, passed on as it comes, and the follow-ups after the marker. */
export function nextSplitter() {
  let held = "", after = "", found = false;
  return {
    /** The part of `text` that can be shown now. */
    push(text: string) {
      if (found) { after += text; return ""; }
      held += text;
      const at = held.indexOf(NEXT_MARK);
      if (at >= 0) { found = true; after = held.slice(at + NEXT_MARK.length); const out = held.slice(0, at).trimEnd(); held = ""; return out; }
      // Keep back whatever could still turn into the marker, with the blank lines before it.
      let keep = 0;
      for (let n = Math.min(NEXT_MARK.length - 1, held.length); n > 0; n--) if (NEXT_MARK.startsWith(held.slice(-n))) { keep = n; break; }
      const body = held.slice(0, held.length - keep), cut = body.trimEnd().length, out = held.slice(0, cut);
      held = held.slice(cut);
      return out;
    },
    /** Call at the end: text still held back (when there was no marker), and the questions. */
    end(): { rest: string; next: string[] } {
      return { rest: found ? "" : held.trimEnd(), next: parseNext(after) };
    },
  };
}

export function parseNext(raw: string): string[] {
  const seen = new Set<string>(), out: string[] = [];
  for (const line of raw.split("\n")) {
    const q = line.replace(/\[\[[^\]]*\]\]/g, "").replace(/^[\s\-*•–]+|^\s*[\d०-९০-৯]+\s*[.)]\s*/g, "").replace(/^["“'*]+|["”'*]+$/g, "").trim();
    if (q.length < 6 || q.length > 140 || !/[?？]$/.test(q) || seen.has(q.toLowerCase())) continue;
    seen.add(q.toLowerCase()); out.push(q);
    if (out.length === 3) break;
  }
  return out;
}

/** When the model gave none: three from the lists, on the subject of the answer when it can be told. */
export function fallbackNext(cites: string[], asked: string[], lang: Lang, day: number): string[] {
  const has = (re: RegExp) => cites.some((c) => re.test(c));
  const first = has(/^(RAM|MBH)/) ? 3 : has(/^(VASTU|HC|PATH|EKADASHI)/) ? 2 : has(/^CHANAKYA/) ? 0 : 1;
  const before = new Set(asked.map((q) => q.trim().toLowerCase()));
  const out: string[] = [];
  for (const [list, skip] of [[first, 1], [first, 2], [(first + 1) % 4, 1], [(first + 2) % 4, 1], [(first + 3) % 4, 1]] as const) {
    const l = LISTS[list];
    for (let i = 0; i < l.length; i++) {
      const q = l[(day + asked.length * 2 + skip + i) % l.length][COL[lang]];
      if (before.has(q.toLowerCase()) || out.includes(q)) continue;
      out.push(q); break;
    }
    if (out.length === 3) break;
  }
  return out;
}
