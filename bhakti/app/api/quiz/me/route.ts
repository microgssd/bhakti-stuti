import { NextRequest } from "next/server";
import { authEnabled, currentUser, getProfile, isMember } from "@/lib/supabase/server";
import { dailyAnswered, dailyQuestion, dailyStreak, japaProgress, quizState } from "@/lib/quiz";
import { isLang, type Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** Small summary for the homepage teaser: rank, next test, japa streak and today's question (without its answer). */
export async function GET(req: NextRequest) {
  const headers = { "cache-control": "private, no-store" };
  if (!authEnabled()) return Response.json({ enabled: false }, { headers });
  const l = req.nextUrl.searchParams.get("lang") ?? "en";
  const lang = (isLang(l) ? l : "en") as Lang;
  const user = await currentUser();
  const daily = await dailyQuestion(lang).catch(() => null);
  const dq = daily ? { q: daily.q, opts: daily.opts } : null;
  if (!user) return Response.json({ enabled: true, signedIn: false, daily: dq }, { headers });
  const [profile, s, japa, answered, streak] = await Promise.all([
    getProfile(user.id), quizState(user.id), japaProgress(user.id).catch(() => null), dailyAnswered(user.id).catch(() => null), dailyStreak(user.id).catch(() => 0),
  ]);
  return Response.json({
    enabled: true, signedIn: true, member: isMember(profile),
    ranksDone: s.ranksDone, passed: s.passedCount, next: s.next,
    japaStreak: japa?.streak ?? 0, japaToday: false,
    daily: dq, answered, dailyStreak: streak,
  }, { headers });
}
