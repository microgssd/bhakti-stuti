import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { bad, istDay, memberWrite, ok, readJson } from "@/lib/member";
import { isPath, openDays, PATHS } from "@/lib/practice";

export const dynamic = "force-dynamic";

/**
 * start  → begins (or continues) a path today
 * check  → day n done; only days already open (n ≤ days since start + 1), so a 40-day sankalp takes 40 days
 * uncheck→ undo a day, unless the path is completed
 * restart→ start again from today (keeps an already issued certificate? no — a restart clears progress, not past certificates)
 */
export async function POST(req: NextRequest) {
  const g = await memberWrite(req);
  if (!g.ok) return g.res;
  const b = await readJson<{ path?: unknown; action?: unknown; day?: unknown }>(req, 300);
  if (!b || !isPath(b.path)) return bad();
  const path = b.path, total = PATHS[path].days, today = istDay();
  const db = supabaseAdmin();
  const { data: row } = await db.from("practice_paths").select("started_on, done, completed_at, cert_id").eq("user_id", g.user.id).eq("path", path).maybeSingle();

  if (b.action === "start" || b.action === "restart") {
    if (row && b.action === "start") return ok({ ok: true, started_on: row.started_on, done: String(row.done) });
    if (row?.cert_id && b.action === "restart") return bad("completed", 409); // finished paths keep their certificate
    const { error } = await db.from("practice_paths").upsert({ user_id: g.user.id, path, started_on: today, done: 0, completed_at: null }, { onConflict: "user_id,path" });
    if (error) { console.error("path:", error.message); return bad("try_later", 503); }
    return ok({ ok: true, started_on: today, done: "0" });
  }

  if (b.action !== "check" && b.action !== "uncheck") return bad();
  if (!row) return bad("not_started", 409);
  if (row.completed_at) return bad("completed", 409);
  const n = Number(b.day);
  if (!Number.isInteger(n) || n < 1 || n > total) return bad();
  if (n > openDays(row.started_on, today, total)) return bad("not_open_yet", 409);
  const bit = 1n << BigInt(n - 1);
  const mask = b.action === "check" ? BigInt(row.done) | bit : BigInt(row.done) & ~bit;
  const full = (1n << BigInt(total)) - 1n;
  const completed = mask === full ? new Date().toISOString() : null;
  const { error } = await db.from("practice_paths").update({ done: mask.toString(), completed_at: completed }).eq("user_id", g.user.id).eq("path", path).is("completed_at", null);
  if (error) { console.error("path:", error.message); return bad("try_later", 503); }
  return ok({ ok: true, done: mask.toString(), completed: Boolean(completed) });
}
