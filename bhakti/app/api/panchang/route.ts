import { NextRequest } from "next/server";
import { pujasOf } from "@/lib/utsav";
import { cityById, monthDays, upcomingEkadashis, upcomingMoonDays, todayIn, type Tradition } from "@/lib/panchang";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const city = cityById(p.get("city"));
  const today = todayIn(city);
  const year = Number(p.get("year")) || today.y;
  const month = Math.min(12, Math.max(1, Number(p.get("month")) || today.m));
  const tradition: Tradition = p.get("tradition") === "vaishnava" ? "vaishnava" : "smarta";
  const mk = `${year}-${String(month).padStart(2, "0")}`;
  const days = monthDays(year, month, city);
  // Ekadashis that fall in (or start just before) the displayed month, plus the next few from today.
  const monthEk = upcomingEkadashis(addDaysYMD({ y: year, m: month, d: 1 }, -3), city, tradition, 3).filter((e) => e.date.startsWith(`${year}-${String(month).padStart(2, "0")}`));
  const pujas = pujasOf(year, city).filter((x) => x.d <= `${mk}-31` && (x.e ?? x.d) >= `${mk}-01`);
  const upcoming = upcomingEkadashis(today, city, tradition, 6);
  const monthMoon = upcomingMoonDays(addDaysYMD({ y: year, m: month, d: 1 }, -2), city, 5).filter((m) => m.date.startsWith(mk));
  const moon = upcomingMoonDays(today, city, 4);
  return Response.json(
    { city, today: `${today.y}-${String(today.m).padStart(2, "0")}-${String(today.d).padStart(2, "0")}`, year, month, tradition, days, monthEkadashis: monthEk, upcoming, monthMoon, moon, pujas },
    { headers: { "cache-control": "public, s-maxage=21600, stale-while-revalidate=86400" } }
  );
}

function addDaysYMD(o: { y: number; m: number; d: number }, n: number) {
  const t = new Date(Date.UTC(o.y, o.m - 1, o.d) + n * 86400000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}
