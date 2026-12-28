import { unstable_cache } from "next/cache";
import { currentMember, istDay } from "../member";
import { supabaseAdmin } from "../supabase/server";
import { VIDHIS, nextDate } from "./index";

/** The visitor's member status and saved city (members only; others get Kolkata). */
export async function vidhiViewer() {
  const m = await currentMember();
  let city = "kolkata";
  if (m) {
    const { data } = await supabaseAdmin().from("reminder_prefs").select("city").eq("user_id", m.user.id).maybeSingle();
    city = data?.city ?? city;
  }
  return { member: Boolean(m), city };
}

/** Next dates for every vidhi in a city, computed once per city per day. */
export const nextDates = (city: string) =>
  unstable_cache(async () => {
    const from = istDay();
    const out: Record<string, string> = {};
    for (const v of VIDHIS) { const d = nextDate(v, city, from); if (d) out[v.slug] = d; }
    return out;
  }, ["vidhi-next", city, istDay()], { revalidate: 21600 })();
