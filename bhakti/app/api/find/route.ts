import { NextRequest } from "next/server";
import { find } from "@/lib/find";
import { isLang, type Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** The menu's search. Public content only, so answers are cached at the edge. */
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80), l = req.nextUrl.searchParams.get("lang") ?? "en";
  const lang = (isLang(l) ? l : "en") as Lang;
  try {
    return Response.json(await find(q, lang), { headers: { "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch (e) {
    console.error("find:", e);
    return Response.json({ items: [], verses: [] }, { status: 500, headers: { "cache-control": "no-store" } });
  }
}
