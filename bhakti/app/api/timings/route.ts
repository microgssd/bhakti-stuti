import { NextRequest } from "next/server";
import { cityById, todayIn } from "@/lib/panchang";
import { timingsOf } from "@/lib/utsav";

export const runtime = "nodejs";

/** Ekadashis and pujas of one year for a city, with the times they begin and end. */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const city = cityById(p.get("city"));
  const now = todayIn(city).y;
  const y = Number(p.get("year"));
  const year = Number.isInteger(y) && y >= now - 1 && y <= now + 3 ? y : now;
  return Response.json(timingsOf(year, city.id), { headers: { "cache-control": "public, s-maxage=604800, stale-while-revalidate=2592000" } });
}
