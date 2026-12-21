import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { bad, cleanText, memberWrite, ok, readJson } from "@/lib/member";
import { isItem } from "@/lib/practice";

export const dynamic = "force-dynamic";
const MAX_NOTES = 300;

/** Private note on a verse or section. An empty note deletes it. */
export async function POST(req: NextRequest) {
  const g = await memberWrite(req);
  if (!g.ok) return g.res;
  const b = await readJson<{ item?: unknown; body?: unknown }>(req, 9000);
  if (!b || !isItem(b.item)) return bad();
  const body = cleanText(b.body, 2000);
  const db = supabaseAdmin();
  if (!body) {
    await db.from("practice_notes").delete().eq("user_id", g.user.id).eq("item", b.item);
    return ok({ ok: true, deleted: true });
  }
  const { data: existing } = await db.from("practice_notes").select("item").eq("user_id", g.user.id).eq("item", b.item).maybeSingle();
  if (!existing) {
    const { count } = await db.from("practice_notes").select("item", { count: "exact", head: true }).eq("user_id", g.user.id);
    if ((count ?? 0) >= MAX_NOTES) return bad("too_many", 409);
  }
  const { error } = await db.from("practice_notes").upsert({ user_id: g.user.id, item: b.item, body, updated_at: new Date().toISOString() }, { onConflict: "user_id,item" });
  if (error) { console.error("note:", error.message); return bad("try_later", 503); }
  return ok();
}
