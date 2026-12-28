import { NextRequest } from "next/server";
import { authEnabled, currentUser, supabaseAdmin } from "@/lib/supabase/server";
import { bad, istDay, ok, publicAction, readJson } from "@/lib/member";
import { dailyQuestion, dailyStreak } from "@/lib/quiz";
import { isLang, type Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** Checks today's fact-of-the-day answer. Anyone may answer; signed-in answers are kept for the streak (first answer counts). */
export async function POST(req: NextRequest) {
  if (!authEnabled()) return bad("off", 404);
  const limited = await publicAction(req, "daily", 60);
  if (limited) return limited;
  const b = await readJson<{ choice?: unknown; lang?: unknown }>(req, 200);
  const choice = Number(b?.choice);
  if (!Number.isInteger(choice) || choice < 0 || choice > 3) return bad();
  const lang = (typeof b?.lang === "string" && isLang(b.lang) ? b.lang : "en") as Lang;
  const day = istDay();
  const q = await dailyQuestion(lang, day);
  if (!q) return bad("no_questions", 404);
  const user = await currentUser();
  let correct = choice === q.correct;
  let streak = 0;
  if (user) {
    const db = supabaseAdmin();
    const { data: prev } = await db.from("quiz_daily").select("correct").eq("user_id", user.id).eq("day", day).maybeSingle();
    if (prev) correct = Boolean(prev.correct);
    else await db.from("quiz_daily").insert({ user_id: user.id, day, correct });
    streak = await dailyStreak(user.id);
  }
  return ok({ correct, answer: q.correct, chosen: choice, explain: q.explain, streak });
}
