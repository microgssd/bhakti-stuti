import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { bad, memberWrite, ok, readJson } from "@/lib/member";
import { CITIES } from "@/lib/panchang";
import { isLang } from "@/lib/i18n";
import { REMINDER_KINDS } from "@/lib/practice";

export const dynamic = "force-dynamic";

/** Save a member's reminder settings: city, tradition, which days, email on/off, language. */
export async function POST(req: NextRequest) {
  const g = await memberWrite(req);
  if (!g.ok) return g.res;
  const b = await readJson<{ city?: unknown; tradition?: unknown; kinds?: unknown; email_on?: unknown; lang?: unknown }>(req, 600);
  if (!b) return bad();
  const city = CITIES.find((c) => c.id === b.city)?.id;
  const tradition = b.tradition === "vaishnava" ? "vaishnava" : "smarta";
  const kinds = Array.isArray(b.kinds) ? [...new Set(b.kinds.filter((k): k is string => (REMINDER_KINDS as readonly unknown[]).includes(k)))] : [];
  if (!city || typeof b.email_on !== "boolean" || !isLang(String(b.lang))) return bad();
  const { error } = await supabaseAdmin().from("reminder_prefs").upsert(
    { user_id: g.user.id, city, tradition, kinds, email_on: b.email_on && Boolean(g.user.email), lang: String(b.lang), updated_at: new Date().toISOString() },
    { onConflict: "user_id" },
  );
  if (error) { console.error("reminders:", error.message); return bad("try_later", 503); }
  return ok();
}
