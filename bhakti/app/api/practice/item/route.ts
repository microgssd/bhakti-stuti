import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { memberRead, ok } from "@/lib/member";
import { isItem } from "@/lib/practice";

export const dynamic = "force-dynamic";

/** Read/bookmark/note state for up to 40 items on the page being viewed. Non-members get {member:false}. */
export async function GET(req: NextRequest) {
  const g = await memberRead();
  if (!g.ok) return ok({ member: false });
  const items = [...new Set((req.nextUrl.searchParams.get("items") ?? "").split(",").filter(isItem))].slice(0, 40);
  if (!items.length) return ok({ member: true, marks: {}, notes: {} });
  const db = supabaseAdmin();
  const [m, n] = await Promise.all([
    db.from("practice_marks").select("item, kind").eq("user_id", g.user.id).in("item", items),
    db.from("practice_notes").select("item, body").eq("user_id", g.user.id).in("item", items),
  ]);
  const marks: Record<string, { read?: boolean; saved?: boolean }> = {};
  for (const r of m.data ?? []) (marks[r.item] ??= {})[r.kind === 1 ? "read" : "saved"] = true;
  const notes: Record<string, string> = {};
  for (const r of n.data ?? []) notes[r.item] = r.body;
  return ok({ member: true, marks, notes });
}
