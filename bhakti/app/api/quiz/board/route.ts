import { NextRequest } from "next/server";
import { bad, ok, readJson, userWrite } from "@/lib/member";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Hide or show yourself on the Gyan Pariksha leaderboard. */
export async function POST(req: NextRequest) {
  const g = await userWrite(req, 200);
  if (!g.ok) return g.res;
  const b = await readJson<{ hidden?: unknown }>(req, 100);
  if (typeof b?.hidden !== "boolean") return bad();
  const { error } = await supabaseAdmin().from("profiles").update({ board_hidden: b.hidden }).eq("id", g.user.id);
  if (error) return bad("try_later", 503);
  return ok({ hidden: b.hidden });
}
