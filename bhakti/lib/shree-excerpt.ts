// @ts-expect-error plain ESM module shared with the build script
import { processTerm } from "./search-options.mjs";
import type { Source } from "./search";

/**
 * Long epic passages are cut to the part that speaks to the question, on sentence borders.
 * The model reads less (cheaper, quicker) and is not distracted by the rest of the chapter.
 */
export function excerpt(text: string, query: string, max: number): string {
  if (text.length <= max * 1.15) return text;
  const want = new Set(query.split(/\s+/).map((w) => processTerm(w) as string | null).filter(Boolean) as string[]);
  const parts = text.match(/[^.!?;]+[.!?;]+["'”’]*\s*|[^.!?;]+$/g) ?? [text];
  const score = parts.map((p) => { const seen = new Set<string>(); for (const w of p.split(/[\s,—-]+/)) { const t = processTerm(w) as string | null; if (t && want.has(t)) seen.add(t); } return seen.size; });
  let best = [0, 0], top = -1;
  for (let a = 0; a < parts.length; a++) {
    let len = 0, s = 0, b = a;
    while (b < parts.length && (len + parts[b].length <= max || b === a)) { len += parts[b].length; s += score[b]; b++; }
    if (s > top) { top = s; best = [a, b]; }
    if (b === parts.length) break;
  }
  const cut = parts.slice(best[0], best[1]).join("").trim().slice(0, max * 1.5);
  return `${best[0] > 0 ? "… " : ""}${cut}${best[1] < parts.length ? " …" : ""}`;
}

const LONG = /^(RAM|MBH|DUTT) /;
export const trimSources = (list: Source[], query: string, max: number, keep: Set<string>): Source[] =>
  list.map((s) => (LONG.test(s.cite) && !keep.has(s.cite) ? { ...s, text: excerpt(s.text, query, max) } : s));
