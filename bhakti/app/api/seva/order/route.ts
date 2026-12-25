import { NextRequest } from "next/server";
import { currentUser } from "@/lib/supabase/server";
import { checkSeva, createSevaOrder, sevaEnabled } from "@/lib/seva";
import { isLang } from "@/lib/i18n";
import { publicAction } from "@/lib/member";
import { SHOW } from "@/lib/switches";
export const dynamic = "force-dynamic";

/** Start a seva payment. Everything except the amount is optional. */
export async function POST(req: NextRequest) {
  if (!SHOW.seva) return Response.json({ error: "not_configured" }, { status: 503 }); // switched off in lib/switches.ts
  const blocked = await publicAction(req, "seva", 20);
  if (blocked) return blocked;
  if (!sevaEnabled()) return Response.json({ error: "not_configured" }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const user = await currentUser().catch(() => null);
  const v = checkSeva({ ...b, lang: isLang(b.lang) ? b.lang : "en", userId: user?.id ?? null });
  if (!v.ok) return Response.json({ error: v.error }, { status: 400 });
  try {
    return Response.json(await createSevaOrder(v.ok));
  } catch (e) {
    console.error("seva order failed", e);
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
