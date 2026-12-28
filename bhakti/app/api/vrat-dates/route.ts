import { NextResponse } from "next/server";
import { CITIES } from "@/lib/panchang";
import { ALL_VRATS, anyVrat } from "@/lib/vrats-all";
import { nextVratDates } from "@/lib/vrat-dates";

// Public, the same for everyone in a city: cached at the CDN for a few hours.
const cache = { headers: { "Cache-Control": "public, s-maxage=21600, stale-while-revalidate=86400" } };

const todayIST = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);

/** ?city=kolkata → next date of every vrat. ?city=kolkata&vrat=pradosh → its next four occurrences. */
export function GET(req: Request) {
  const u = new URL(req.url);
  const city = u.searchParams.get("city") ?? "kolkata";
  if (!CITIES.some((c) => c.id === city)) return NextResponse.json({ error: "unknown city" }, { status: 400 });
  const trad = u.searchParams.get("trad") === "vaishnava" ? "vaishnava" : "smarta";
  const today = todayIST();
  const slug = u.searchParams.get("vrat");
  if (slug) {
    const v = anyVrat(slug);
    if (!v) return NextResponse.json({ error: "unknown vrat" }, { status: 400 });
    return NextResponse.json({ today, dates: nextVratDates(v, city, today, 4, trad) }, cache);
  }
  const next: Record<string, { d: string; a?: string; b?: string } | null> = {};
  for (const v of ALL_VRATS) next[v.slug] = nextVratDates(v, city, today, 1, trad)[0] ?? null;
  return NextResponse.json({ today, next }, cache);
}
