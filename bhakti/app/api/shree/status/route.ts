export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { aiHealth } from "@/lib/ai-health";
import { requireAdmin } from "@/lib/admin";
import { authEnabled } from "@/lib/supabase/server";
import { env } from "@/lib/llm";

/**
 * Shree AI health check for the site owner.
 * - With Google login set up: open it while signed in with an ADMIN_EMAILS address.
 * - Without login: set SHREE_AI_STATUS_KEY in the hosting settings and open /api/shree/status?key=THAT_VALUE
 */
export async function GET(req: Request) {
  const key = env("SHREE_AI_STATUS_KEY");
  const given = new URL(req.url).searchParams.get("key");
  const okByKey = Boolean(key && given === key);
  const okByAdmin = authEnabled() && Boolean(await requireAdmin().catch(() => null));
  if (!okByKey && !okByAdmin) return new Response("Not found", { status: 404 });
  return Response.json(await aiHealth({ test: true }), { headers: { "cache-control": "no-store" } });
}
