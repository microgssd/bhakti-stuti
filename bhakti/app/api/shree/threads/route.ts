import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { bad, cleanText, memberRead, memberWrite, ok, readJson } from "@/lib/member";

export const dynamic = "force-dynamic";
const MAX_THREADS = 20, MAX_TURNS = 20;
const isId = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f-]{36}$/.test(s);

type Cite = { cite: string; label: string; href: string };
type Turn = { q: string; a: string; c?: Cite[] };
/** Keep only what we need to show a past chat: question, answer, cited ids. Size-capped. */
function cleanTurns(v: unknown): Turn[] | null {
  if (!Array.isArray(v) || v.length === 0 || v.length > MAX_TURNS) return null;
  const out: Turn[] = [];
  for (const t of v) {
    if (!t || typeof t !== "object") return null;
    const q = cleanText((t as Turn).q, 600), a = cleanText((t as Turn).a, 6000);
    if (!q || !a) return null;
    const c = (Array.isArray((t as Turn).c) ? (t as Turn).c! : [])
      .filter((x) => x && typeof x.cite === "string" && typeof x.href === "string" && x.href.startsWith("/") && !x.href.startsWith("//"))
      .slice(0, 12)
      .map((x) => ({ cite: x.cite.slice(0, 20), label: cleanText(x.label, 80), href: x.href.slice(0, 80) }));
    out.push({ q, a, c });
  }
  return out;
}

/** Members' saved Shree AI chats: list (no id) or one chat (?id=). Kept for 90 days, newest 20. */
export async function GET(req: NextRequest) {
  const g = await memberRead();
  if (!g.ok) return g.res;
  const id = req.nextUrl.searchParams.get("id");
  const db = supabaseAdmin();
  if (id) {
    if (!isId(id)) return bad();
    const { data } = await db.from("ai_threads").select("id, title, messages, updated_at").eq("id", id).eq("user_id", g.user.id).maybeSingle();
    return data ? ok(data) : bad("not_found", 404);
  }
  const { data } = await db.from("ai_threads").select("id, title, updated_at").eq("user_id", g.user.id).order("updated_at", { ascending: false }).limit(MAX_THREADS);
  return ok({ threads: data ?? [] });
}

/** Save (create or update) a chat after an answer finishes. */
export async function POST(req: NextRequest) {
  const g = await memberWrite(req);
  if (!g.ok) return g.res;
  const b = await readJson<{ id?: unknown; messages?: unknown }>(req, 140_000);
  let messages = b && cleanTurns(b.messages);
  if (!b || !messages) return bad();
  // Keep each saved chat small (the database stores at most ~40 KB per chat): drop the oldest turns if needed.
  while (messages.length > 1 && Buffer.byteLength(JSON.stringify(messages)) > 36_000) messages = messages.slice(1);
  const title = messages[0].q.slice(0, 120);
  const db = supabaseAdmin();
  const now = new Date().toISOString();
  if (b.id !== undefined) {
    if (!isId(b.id)) return bad();
    const { data } = await db.from("ai_threads").update({ title, messages, updated_at: now }).eq("id", b.id).eq("user_id", g.user.id).select("id").maybeSingle();
    if (data) return ok({ ok: true, id: data.id });
  }
  const { data, error } = await db.from("ai_threads").insert({ user_id: g.user.id, title, messages, updated_at: now }).select("id").single();
  if (error) { console.error("threads:", error.message); return bad("try_later", 503); }
  // Keep the newest MAX_THREADS.
  const { data: old } = await db.from("ai_threads").select("id").eq("user_id", g.user.id).order("updated_at", { ascending: false }).range(MAX_THREADS, MAX_THREADS + 20);
  if (old?.length) await db.from("ai_threads").delete().in("id", old.map((o) => o.id)).eq("user_id", g.user.id);
  return ok({ ok: true, id: data.id });
}

export async function DELETE(req: NextRequest) {
  const g = await memberWrite(req);
  if (!g.ok) return g.res;
  const id = req.nextUrl.searchParams.get("id");
  if (!isId(id)) return bad();
  await supabaseAdmin().from("ai_threads").delete().eq("id", id).eq("user_id", g.user.id);
  return ok();
}
