import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { bad, memberWrite, ok, readJson } from "@/lib/member";
import { cleanName, isPath, newCertId } from "@/lib/practice";

export const dynamic = "force-dynamic";

/**
 * Issue the certificate for a completed path, with the name the member types (once; the name is then fixed).
 * Completion is only ever set by the day-by-day checks above, so a certificate cannot be had without the days.
 */
export async function POST(req: NextRequest) {
  const g = await memberWrite(req);
  if (!g.ok) return g.res;
  const b = await readJson<{ path?: unknown; name?: unknown }>(req, 500);
  if (!b || !isPath(b.path)) return bad();
  const db = supabaseAdmin();
  const { data: row } = await db.from("practice_paths").select("completed_at, cert_id").eq("user_id", g.user.id).eq("path", b.path).maybeSingle();
  if (!row?.completed_at) return bad("not_completed", 409);
  if (row.cert_id) return ok({ ok: true, id: row.cert_id });
  const name = cleanName(b.name);
  if (name.length < 2) return bad("name");
  for (let i = 0; i < 3; i++) {
    const id = newCertId(crypto.randomBytes(10));
    const { error } = await db.from("practice_paths").update({ cert_id: id, cert_name: name, cert_at: new Date().toISOString() })
      .eq("user_id", g.user.id).eq("path", b.path).is("cert_id", null);
    if (!error) return ok({ ok: true, id });
    if (!/cert_id/.test(error.message)) { console.error("certificate:", error.message); break; }
  }
  return bad("try_later", 503);
}
