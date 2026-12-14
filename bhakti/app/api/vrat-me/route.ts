import { NextRequest, NextResponse } from "next/server";
import { currentMember } from "@/lib/member";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isLang, type Lang } from "@/lib/i18n";
import { COMMON_TIPS } from "@/lib/vrats";
import { isTracked, tableFor, trackInfo } from "@/lib/sankalp";

export const dynamic = "force-dynamic";

/**
 * The personal part of a vrat page, loaded after the (static, CDN-cached) page shows:
 * member or not, an active sankalp for this vrat, saved city/tradition, and the members-only pro tips.
 */
export async function GET(req: NextRequest) {
  const noStore = { headers: { "cache-control": "private, no-store" } };
  const slug = req.nextUrl.searchParams.get("vrat") ?? "";
  const langQ = req.nextUrl.searchParams.get("lang") ?? "en";
  if (!isTracked(slug)) return NextResponse.json({ error: "unknown vrat" }, { status: 400, ...noStore });
  const lang = (isLang(langQ) ? langQ : "en") as Lang;
  const m = await currentMember();
  if (!m) return NextResponse.json({ member: false }, noStore);
  const db = supabaseAdmin();
  const [{ data: pref }, { data: act }] = await Promise.all([
    db.from("reminder_prefs").select("city, tradition").eq("user_id", m.user.id).maybeSingle(),
    db.from(tableFor(slug)).select("id").eq("user_id", m.user.id).eq("vrat", slug).eq("status", "active").maybeSingle(),
  ]);
  return NextResponse.json({
    member: true,
    active: act?.id ?? null,
    city: pref?.city ?? "kolkata",
    tradition: pref?.tradition ?? "smarta",
    tips: [...trackInfo(slug).tips[lang], ...COMMON_TIPS[lang]],
  }, noStore);
}
