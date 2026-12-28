import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { bad, memberWrite, ok, readJson } from "@/lib/member";
import { isItem } from "@/lib/practice";

export const dynamic = "force-dynamic";
const MAX_MARKS = 3000;

/** Mark a chapter/section as read (kind 1) or bookmark a verse (kind 2). */
export async function POST(req: NextRequest) {
  const g = await memberWrite(req);
  if (!g.ok) return g.res;
  const b = await readJson<{ item?: unknown; kind?: unknown; on?: unknown }>(req, 300);
  if (!b || !isItem(b.item) || (b.kind !== 1 && b.kind !== 2) || typeof b.on !== "boolean") return bad();
  const db = supabaseAdmin();
  if (!b.on) {
    await db.from("practice_marks").delete().eq("user_id", g.user.id).eq("kind", b.kind).eq("item", b.item);
    return ok();
  }
  const { count } = await db.from("practice_marks").select("item", { count: "exact", head: true }).eq("user_id", g.user.id);
  if ((count ?? 0) >= MAX_MARKS) return bad("too_many", 409);
  const { error } = await db.from("practice_marks").upsert({ user_id: g.user.id, kind: b.kind, item: b.item }, { onConflict: "user_id,kind,item", ignoreDuplicates: true });
  if (error) { console.error("mark:", error.message); return bad("try_later", 503); }
  return ok();
}
