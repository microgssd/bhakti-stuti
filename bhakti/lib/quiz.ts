import crypto from "node:crypto";
import { supabaseAdmin } from "./supabase/server";
import { istDay } from "./member";
import type { Lang } from "./i18n";
import { FREE_RANKS, JAPA_MILESTONES, PASS_MARK, QUESTIONS_PER_TEST, RANKS, RETRY_MINUTES, TESTS_PER_RANK } from "./quiz-ranks";

/* ------------------------------------------------------------------------------------------------
 * Gyan Pariksha, server side. Questions and answers live only in Supabase (quiz_questions, RLS on,
 * no client grants). A test is served shuffled with a signed token describing the order; the score
 * is worked out here on submit, so the browser never sees an answer before it has answered.
 * ---------------------------------------------------------------------------------------------- */

export type TestKey = `${number}-${number}`;
export type QuizState = {
  tests: Record<TestKey, { best: number; passed: boolean }>;
  /** Ranks fully completed (all 5 tests passed), in order from rank 1. */
  ranksDone: number;
  /** Next test to take, or null when everything is done. */
  next: { rank: number; test: number } | null;
  passedCount: number;
};

const key = (r: number, t: number) => `${r}-${t}` as TestKey;

export async function quizState(userId: string): Promise<QuizState> {
  const { data } = await supabaseAdmin().from("quiz_progress").select("rank, test, best, passed_at").eq("user_id", userId);
  const tests: QuizState["tests"] = {};
  for (const row of data ?? []) tests[key(row.rank, row.test)] = { best: row.best, passed: Boolean(row.passed_at) };
  let ranksDone = 0;
  for (const r of RANKS) {
    if (Array.from({ length: TESTS_PER_RANK }, (_, i) => tests[key(r.n, i + 1)]?.passed).every(Boolean)) ranksDone = r.n;
    else break;
  }
  let next: QuizState["next"] = null;
  outer: for (const r of RANKS) for (let t = 1; t <= TESTS_PER_RANK; t++) if (!tests[key(r.n, t)]?.passed) { next = { rank: r.n, test: t }; break outer; }
  const passedCount = Object.values(tests).filter((x) => x.passed).length;
  return { tests, ranksDone, next, passedCount };
}

export const emptyState = (): QuizState => ({ tests: {}, ranksDone: 0, next: { rank: 1, test: 1 }, passedCount: 0 });

/** A test opens when the one before it is passed (test 1 of a rank needs the whole previous rank). */
export function isUnlocked(s: QuizState, rank: number, test: number) {
  if (rank === 1 && test === 1) return true;
  if (test > 1) return Boolean(s.tests[key(rank, test - 1)]?.passed);
  return s.ranksDone >= rank - 1;
}

export const needsMembership = (rank: number) => rank > FREE_RANKS;

/* ---------------- Signed test tokens ---------------- */

const secret = () => process.env.QUIZ_SECRET || crypto.createHash("sha256").update("quiz:" + (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "dev")).digest("hex");
type TokenBody = { u: string; r: number; t: number; ids: number[]; p: number[][]; i: number };

function sign(body: TokenBody) {
  const b = Buffer.from(JSON.stringify(body)).toString("base64url");
  return `${b}.${crypto.createHmac("sha256", secret()).update(b).digest("base64url")}`;
}
function verify(token: unknown): TokenBody | null {
  if (typeof token !== "string" || token.length > 4000) return null;
  const [b, sig] = token.split(".");
  if (!b || !sig) return null;
  const good = crypto.createHmac("sha256", secret()).update(b).digest("base64url");
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  try { return JSON.parse(Buffer.from(b, "base64url").toString()) as TokenBody; } catch { return null; }
}

function shuffle<T>(a: T[]) {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [x[i], x[j]] = [x[j], x[i]]; }
  return x;
}

type QRow = { id: number; rank: number; test: number; pos: number; q: Record<Lang, string>; opts: Record<Lang, string[]>; answer: number; explain: Record<Lang, string> | null };

/** Minutes left before a failed test can be retried (0 = can start now). */
export async function retryWait(userId: string, rank: number, test: number) {
  const { data } = await supabaseAdmin().from("quiz_attempts").select("score, total, at")
    .eq("user_id", userId).eq("rank", rank).eq("test", test).order("at", { ascending: false }).limit(1).maybeSingle();
  if (!data || data.score * 10 >= data.total * PASS_MARK) return 0;
  const left = Date.parse(data.at) + RETRY_MINUTES * 60_000 - Date.now();
  return left > 0 ? Math.ceil(left / 60_000) : 0;
}

export async function startTest(userId: string, rank: number, test: number, lang: Lang) {
  const { data, error } = await supabaseAdmin().from("quiz_questions").select("id, q, opts").eq("rank", rank).eq("test", test).order("pos").limit(QUESTIONS_PER_TEST);
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as Pick<QRow, "id" | "q" | "opts">[];
  if (!rows.length) return null;
  const order = shuffle(rows);
  const perms = order.map((row) => shuffle(row.opts.en.map((_, i) => i)));
  const token = sign({ u: userId, r: rank, t: test, ids: order.map((x) => x.id), p: perms, i: Date.now() });
  const pick = (o: Record<Lang, string> | Record<Lang, string[]>) => (o as Record<Lang, unknown>)[lang] ?? (o as Record<Lang, unknown>).en;
  return {
    token,
    questions: order.map((row, k) => ({ q: pick(row.q) as string, opts: perms[k].map((i) => (pick(row.opts) as string[])[i]) })),
  };
}

export type SubmitResult = {
  score: number; total: number; passed: boolean; best: number;
  results: { correct: number; chosen: number; ok: boolean; explain: string }[];
  rankCompleted: number | null; ranksDone: number;
};

export async function submitTest(userId: string, token: unknown, answers: unknown, lang: Lang): Promise<SubmitResult | { error: string }> {
  const t = verify(token);
  if (!t || t.u !== userId) return { error: "bad_token" };
  if (Date.now() - t.i > 3 * 3600_000) return { error: "expired" };
  if (!Array.isArray(answers) || answers.length !== t.ids.length) return { error: "bad_answers" };
  const db = supabaseAdmin();
  // One submit per served test: refuse if an attempt for this test was saved after the token was issued.
  const { data: dup } = await db.from("quiz_attempts").select("id").eq("user_id", userId).eq("rank", t.r).eq("test", t.t).gte("at", new Date(t.i).toISOString()).limit(1);
  if (dup?.length) return { error: "already_submitted" };
  const { data, error } = await db.from("quiz_questions").select("id, answer, explain").in("id", t.ids);
  if (error || !data) return { error: "try_later" };
  const byId = new Map(data.map((row) => [row.id as number, row as Pick<QRow, "id" | "answer" | "explain">]));
  let score = 0;
  const results = t.ids.map((id, k) => {
    const row = byId.get(id);
    const chosen = Number.isInteger(answers[k]) ? Number(answers[k]) : -1;
    const correct = row ? t.p[k].indexOf(row.answer) : -1;
    const ok = chosen >= 0 && chosen === correct;
    if (ok) score++;
    const ex = row?.explain ?? null;
    return { correct, chosen, ok, explain: ex ? ex[lang] ?? ex.en ?? "" : "" };
  });
  const total = t.ids.length;
  const { data: passed, error: e2 } = await db.rpc("quiz_record", { p_user: userId, p_rank: t.r, p_test: t.t, p_score: score, p_total: total });
  if (e2) { console.error("quiz_record:", e2.message); return { error: "try_later" }; }
  const s = await quizState(userId);
  const rankCompleted = passed && s.ranksDone >= t.r && t.t === TESTS_PER_RANK ? t.r : null;
  return { score, total, passed: Boolean(passed), best: s.tests[key(t.r, t.t)]?.best ?? score, results, rankCompleted, ranksDone: s.ranksDone };
}

/* ---------------- Fact of the day ---------------- */

const dayHash = (day: string) => crypto.createHash("sha256").update("daily:" + day).digest();

/** One question a day for everyone, picked from ranks 1–6 so it stays approachable; option order fixed per day. */
export async function dailyQuestion(lang: Lang, day = istDay()) {
  const db = supabaseAdmin();
  const { count } = await db.from("quiz_questions").select("id", { count: "exact", head: true }).lte("rank", 6);
  if (!count) return null;
  const h = dayHash(day);
  const offset = h.readUInt32BE(0) % count;
  const { data } = await db.from("quiz_questions").select("id, q, opts, answer, explain, rank").lte("rank", 6).order("id").range(offset, offset).maybeSingle();
  if (!data) return null;
  const row = data as QRow;
  const perm = [0, 1, 2, 3].sort((a, b) => h[4 + a] - h[4 + b] || a - b);
  const opts = (row.opts[lang] ?? row.opts.en) as string[];
  return {
    day, id: row.id, rank: row.rank,
    q: row.q[lang] ?? row.q.en,
    opts: perm.map((i) => opts[i]),
    correct: perm.indexOf(row.answer),
    explain: row.explain ? row.explain[lang] ?? row.explain.en : "",
  };
}

export async function dailyAnswered(userId: string, day = istDay()) {
  const { data } = await supabaseAdmin().from("quiz_daily").select("correct").eq("user_id", userId).eq("day", day).maybeSingle();
  return data ? { correct: Boolean(data.correct) } : null;
}

/** Days in a row the daily question was answered (ending today or yesterday). */
export async function dailyStreak(userId: string) {
  const { data } = await supabaseAdmin().from("quiz_daily").select("day").eq("user_id", userId).gte("day", istDay(-400)).order("day", { ascending: false }).limit(400);
  const days = new Set((data ?? []).map((r) => r.day as string));
  const prev = (d: string) => new Date(Date.parse(d + "T00:00:00Z") - 86400_000).toISOString().slice(0, 10);
  let d = days.has(istDay()) ? istDay() : istDay(-1);
  let n = 0;
  while (days.has(d)) { n++; d = prev(d); }
  return n;
}

/* ---------------- Leaderboard ---------------- */

/** "Priya Sharma" → "Priya S."; never shows an email. */
export function boardName(name: string | null | undefined) {
  const parts = (name ?? "").normalize("NFC").replace(/[^\p{L}\p{M}\s.'-]/gu, "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return null;
  return parts.length === 1 ? parts[0].slice(0, 18) : `${parts[0].slice(0, 18)} ${parts[parts.length - 1][0]}.`;
}

/** rank = ranks completed (0 = working on rank 1). */
export type BoardRow = { pos: number; name: string | null; passed: number; points: number; rank: number; you: boolean };

export async function leaderboard(userId: string | null, limit = 20): Promise<{ rows: BoardRow[]; you: number | null; hidden: boolean }> {
  const db = supabaseAdmin();
  const [{ data }, pos, prof] = await Promise.all([
    db.rpc("quiz_leaderboard", { p_limit: limit }),
    userId ? db.rpc("quiz_position", { p_user: userId }) : Promise.resolve({ data: null }),
    userId ? db.from("profiles").select("board_hidden").eq("id", userId).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const rows = ((data ?? []) as { user_id: string; name: string | null; passed: number; points: number }[]).map((r, i) => ({
    pos: i + 1, name: boardName(r.name), passed: r.passed, points: r.points,
    rank: Math.min(9, Math.floor(r.passed / TESTS_PER_RANK)), you: r.user_id === userId,
  }));
  return { rows, you: (pos.data as number | null) ?? null, hidden: Boolean((prof.data as { board_hidden?: boolean } | null)?.board_hidden) };
}

/* ---------------- Japa milestones ---------------- */

export async function japaProgress(userId: string) {
  const db = supabaseAdmin();
  const [{ data: totals }, { data: days }] = await Promise.all([
    db.from("japa_totals").select("n").eq("user_id", userId),
    db.from("japa_days").select("day, n").eq("user_id", userId).gt("n", 0).order("day").limit(5000),
  ]);
  const lifetime = (totals ?? []).reduce((s, r) => s + Number(r.n), 0);
  const set = [...new Set((days ?? []).map((r) => r.day as string))].sort();
  let best = 0, run = 0, prev = "";
  for (const d of set) {
    run = prev && Date.parse(d) - Date.parse(prev) === 86400_000 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  const today = istDay(), yesterday = istDay(-1);
  const current = prev === today || prev === yesterday ? run : 0;
  const earned = JAPA_MILESTONES.filter((m) => (m.kind === "count" ? lifetime >= m.target : best >= m.target)).map((m) => m.key);
  return { lifetime, bestStreak: best, streak: current, earned };
}
