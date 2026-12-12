import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { bad, cleanText, memberWrite, ok, readJson } from "@/lib/member";
import { CITIES } from "@/lib/panchang";
import { cleanName, newCertId } from "@/lib/practice";
import { isVrat, VRATS } from "@/lib/vrats";
import { canMark, progress, sawanMondays, schedule, todayFor, type Sankalp } from "@/lib/sankalp";

export const dynamic = "force-dynamic";
const MAX_ACTIVE = 5, MAX_TOTAL = 40;
const COLS = "id, vrat, target, start_on, city, tradition, wish, marks, status, completed_at, cert_id";
const isId = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f-]{36}$/.test(s);
const isDate = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);

/**
 * start  {vrat, count, city, tradition, wish?}  — begins today (dates follow from the vrat's weekday / panchang)
 * mark   {id, date, state: "d" | "s" | null}   — only a scheduled vrat day, today or up to 7 days back
 * stop   {id}                                    — leave a sankalp (kept 180 days, then removed)
 * cert   {id, name}                              — certificate once the count is complete
 */
export async function POST(req: NextRequest) {
  const g = await memberWrite(req);
  if (!g.ok) return g.res;
  const b = await readJson<Record<string, unknown>>(req, 1200);
  if (!b) return bad();
  const db = supabaseAdmin();
  const uid = g.user.id;

  if (b.action === "start") {
    if (!isVrat(b.vrat)) return bad();
    const v = VRATS[b.vrat];
    const city = CITIES.find((c) => c.id === b.city)?.id ?? "kolkata";
    const tradition = b.tradition === "vaishnava" ? "vaishnava" : "smarta";
    let target = Number(b.count);
    if (b.vrat === "sawan-somvar") {
      target = sawanMondays(todayFor(city), city).length;
      if (!target) return bad("no_dates");
    } else if (!v.counts.includes(target)) return bad();
    const [{ count: active }, { count: total }] = await Promise.all([
      db.from("vrat_sankalps").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("status", "active"),
      db.from("vrat_sankalps").select("id", { count: "exact", head: true }).eq("user_id", uid),
    ]);
    if ((active ?? 0) >= MAX_ACTIVE) return bad("too_many_active", 409);
    if ((total ?? 0) >= MAX_TOTAL) return bad("too_many", 409);
    const { data: same } = await db.from("vrat_sankalps").select("id").eq("user_id", uid).eq("vrat", b.vrat).eq("status", "active").maybeSingle();
    if (same) return bad("already_active", 409);
    const { data, error } = await db.from("vrat_sankalps")
      .insert({ user_id: uid, vrat: b.vrat, target, start_on: todayFor(city), city, tradition, wish: cleanText(b.wish, 200) || null })
      .select("id").single();
    if (error) { console.error("sankalp:", error.message); return bad("try_later", 503); }
    return ok({ ok: true, id: data.id });
  }

  if (!isId(b.id)) return bad();
  const { data: row } = await db.from("vrat_sankalps").select(COLS).eq("id", b.id).eq("user_id", uid).maybeSingle();
  if (!row) return bad("not_found", 404);
  const s = row as unknown as Sankalp;

  if (b.action === "stop") {
    if (s.status !== "active") return ok();
    await db.from("vrat_sankalps").update({ status: "stopped", updated_at: new Date().toISOString() }).eq("id", s.id).eq("user_id", uid);
    return ok();
  }

  if (b.action === "mark") {
    if (s.status !== "active") return bad("not_active", 409);
    if (!isDate(b.date) || !(b.state === "d" || b.state === "s" || b.state === null)) return bad();
    if (b.state === "s" && !VRATS[s.vrat].skipOk) return bad();
    const today = todayFor(s.city);
    if (!canMark(b.date, today) || b.date < s.start_on) return bad("not_open", 409);
    if (!schedule(s).some((x) => x.date === b.date)) return bad("not_a_vrat_day", 409);
    const marks = { ...s.marks };
    if (b.state) marks[b.date] = b.state; else delete marks[b.date];
    // Keep only scheduled days (and the jsonb small).
    const p = progress({ ...s, marks }, today);
    const completed = p.completed;
    const { error } = await db.from("vrat_sankalps").update({
      marks, status: completed ? "completed" : "active", completed_at: completed ? new Date().toISOString() : null, updated_at: new Date().toISOString(),
    }).eq("id", s.id).eq("user_id", uid).eq("status", "active");
    if (error) { console.error("sankalp mark:", error.message); return bad("try_later", 503); }
    return ok({ ok: true, done: p.done, target: p.target, completed });
  }

  if (b.action === "cert") {
    if (s.status !== "completed") return bad("not_completed", 409);
    if (s.cert_id) return ok({ ok: true, cid: s.cert_id });
    const name = cleanName(b.name);
    if (name.length < 2) return bad("name");
    for (let i = 0; i < 3; i++) {
      const cid = newCertId(crypto.randomBytes(10));
      const { error } = await db.from("vrat_sankalps").update({ cert_id: cid, cert_name: name, cert_at: new Date().toISOString() }).eq("id", s.id).eq("user_id", uid).is("cert_id", null);
      if (!error) return ok({ ok: true, cid });
      if (!/cert_id/.test(error.message)) break;
    }
    return bad("try_later", 503);
  }
  return bad();
}
