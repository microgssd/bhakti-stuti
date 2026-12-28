import { NextRequest } from "next/server";
import { bad, ok, readJson, userWrite } from "@/lib/member";
import { isMember } from "@/lib/supabase/server";
import { isUnlocked, needsMembership, quizState, retryWait, startTest } from "@/lib/quiz";
import { isLang, type Lang } from "@/lib/i18n";
import { TESTS_PER_RANK } from "@/lib/quiz-ranks";

export const dynamic = "force-dynamic";

/** Serves one Gyan Pariksha test: shuffled questions and options (no answers) plus a signed token. */
export async function POST(req: NextRequest) {
  const g = await userWrite(req, 400);
  if (!g.ok) return g.res;
  const b = await readJson<{ rank?: unknown; test?: unknown; lang?: unknown }>(req, 300);
  const rank = Number(b?.rank), test = Number(b?.test);
  if (!Number.isInteger(rank) || rank < 1 || rank > 9 || !Number.isInteger(test) || test < 1 || test > TESTS_PER_RANK) return bad();
  const lang = (typeof b?.lang === "string" && isLang(b.lang) ? b.lang : "en") as Lang;
  if (needsMembership(rank) && !isMember(g.profile)) return bad("members_only", 403);
  const s = await quizState(g.user.id);
  if (!isUnlocked(s, rank, test)) return bad("not_open", 403);
  const wait = await retryWait(g.user.id, rank, test);
  if (wait > 0) return Response.json({ error: "wait", minutes: wait }, { status: 429, headers: { "cache-control": "no-store" } });
  try {
    const t = await startTest(g.user.id, rank, test, lang);
    if (!t) return bad("no_questions", 404);
    return ok(t);
  } catch (e) {
    console.error("quiz start:", e);
    return bad("try_later", 503);
  }
}
