import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { bad, cleanText, istDay, memberWrite, ok, readJson } from "@/lib/member";
import { cityById, CITIES } from "@/lib/panchang";
import { nextTithiDate, tithiOf } from "@/lib/tithi-dates";

export const dynamic = "force-dynamic";
const MAX_DATES = 30;
const KINDS = ["birthday", "anniversary", "shraddha", "other"];

/** Add a family date (we work out its tithi and the next time it comes round) or delete one. */
export async function POST(req: NextRequest) {
  const g = await memberWrite(req);
  if (!g.ok) return g.res;
  const b = await readJson<{ action?: unknown; id?: unknown; label?: unknown; kind?: unknown; date?: unknown; city?: unknown }>(req, 800);
  if (!b) return bad();
  const db = supabaseAdmin();

  if (b.action === "delete") {
    if (typeof b.id !== "string" || !/^[0-9a-f-]{36}$/.test(b.id)) return bad();
    await db.from("family_dates").delete().eq("id", b.id).eq("user_id", g.user.id);
    return ok();
  }
  if (b.action !== "add") return bad();
  const label = cleanText(b.label, 60);
  const kind = KINDS.includes(String(b.kind)) ? String(b.kind) : null;
  const date = typeof b.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : null;
  const cityOk = CITIES.some((c) => c.id === b.city);
  if (!label || !kind || !date || !cityOk || date < "1900-01-01" || date > istDay(400)) return bad();
  const { count } = await db.from("family_dates").select("id", { count: "exact", head: true }).eq("user_id", g.user.id);
  if ((count ?? 0) >= MAX_DATES) return bad("too_many", 409);

  const city = cityById(String(b.city));
  const t = tithiOf(date, city);
  const next = nextTithiDate(t.tithi, t.monthIndex, city, istDay());
  const { data, error } = await db.from("family_dates")
    .insert({ user_id: g.user.id, label, kind, greg_date: date, city: city.id, tithi: t.tithi, month_index: t.monthIndex, next_date: next })
    .select("id, label, kind, greg_date, city, tithi, month_index, next_date").single();
  if (error) { console.error("family:", error.message); return bad("try_later", 503); }
  return ok({ ok: true, row: data, adhika: t.adhika });
}
