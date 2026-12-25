/* Kept for app versions up to 1.17.0; the website and newer apps use /api/audio/books and /api/audio/heard. */
import { NextRequest, NextResponse } from "next/server";
import { FREE_LISTENS, MEMBER_LISTENS } from "@/lib/gita-audio";
import { audioLink, gitaManifest, lockAudio } from "@/lib/gita-audio-server";
import { DEVICE_COOKIE, deviceCookie, deviceIdFromCookies, newDeviceId } from "@/lib/devices";
import { ipOf, bump, istDay, readJson, sameOrigin } from "@/lib/member";
import { authEnabled, currentUser, getProfile, isAdminEmail, isMember, supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const no = (error: string, status: number, more = {}) => NextResponse.json({ error, ...more }, { status, headers: { "cache-control": "no-store" } });
/** Guests are counted per browser. This wide cap per network only stops scripts that keep changing their browser id. */
const GUEST_NETWORK_DAILY = 400;

/**
 * Ask to play one shloka: counts it for today (India time) and returns a link to the recording.
 * Free users and guests hear FREE_LISTENS different shlokas a day, members MEMBER_LISTENS; a shloka already
 * heard today can be repeated without using another. 429 when today's are used up.
 */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return no("bad_origin", 403);
  if (!authEnabled()) return no("not_ready", 404);
  const b = await readJson<{ ref?: unknown; source?: unknown }>(req, 500);
  const ref = typeof b?.ref === "string" ? b.ref : "";
  try {
    await lockAudio();
    const man = await gitaManifest();
    if (!man || !Object.hasOwn(man.t, ref)) return no("not_found", 404);
    const user = await currentUser();
    const profile = user ? await getProfile(user.id) : null;
    const member = Boolean(user && (isMember(profile) || isAdminEmail(user.email)));
    const limit = member ? MEMBER_LISTENS : FREE_LISTENS;
    const known = await deviceIdFromCookies();
    const device = known ?? newDeviceId();
    if (!user && (await bump(`au:${ipOf(req)}`)) > GUEST_NETWORK_DAILY) return no("slow_down", 429, { limit, member });
    const { data, error } = await supabaseAdmin().rpc("audio_listen", {
      p_day: istDay(), p_who: user ? `u:${user.id}` : `d:${device}`, p_user: user?.id ?? null, p_ref: ref,
      p_source: b?.source === "app" ? "app" : "web", p_member: member, p_limit: limit,
    });
    if (error) throw new Error(error.message);
    const { ok, used } = data as { ok: boolean; used: number };
    if (!ok) return no("limit", 429, { used, limit, member });
    const url = await audioLink(ref);
    if (!url) throw new Error("no link");
    const res = NextResponse.json({ url, used, limit, member }, { headers: { "cache-control": "no-store" } });
    if (!known && !req.cookies.get(DEVICE_COOKIE)) { const c = deviceCookie(device); res.cookies.set(c.name, c.value, c.options); }
    return res;
  } catch (e) {
    console.error("audio listen:", e);
    return no("try_later", 503);
  }
}
