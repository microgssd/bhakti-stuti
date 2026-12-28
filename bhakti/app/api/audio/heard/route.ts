import { NextRequest, NextResponse } from "next/server";
import { findShelf, readAudioId } from "@/lib/audio-books";
import { DEVICE_COOKIE, deviceCookie, deviceIdFromCookies, newDeviceId } from "@/lib/devices";
import { bump, ipOf, istDay, readJson, sameOrigin } from "@/lib/member";
import { authEnabled, currentUser, getProfile, isAdminEmail, isMember, supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
const done = (status = 204) => new NextResponse(null, { status, headers: { "cache-control": "no-store" } });
/** Listening has no limit. These only stop a script from filling the counter. */
const GUEST_NETWORK_DAILY = 3000, NO_LIMIT = 2000;

/** Counts one play for Admin → Overview. The recording plays whether or not this succeeds. */
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return done(403);
  if (!authEnabled()) return done();
  const b = await readJson<{ id?: unknown; source?: unknown }>(req, 300);
  const id = typeof b?.id === "string" ? b.id : "";
  if (!/^c?\d{1,2}\.\d{1,2}$/.test(id)) return done(400);
  try {
    const { book, ref } = readAudioId(id);
    const { shelf } = await findShelf(book);
    if (!shelf || !Object.hasOwn(shelf.t, ref)) return done(404);
    const user = await currentUser();
    if (!user && (await bump(`ah:${ipOf(req)}`)) > GUEST_NETWORK_DAILY) return done(429);
    const profile = user ? await getProfile(user.id) : null;
    const known = await deviceIdFromCookies();
    const device = known ?? newDeviceId();
    const { error } = await supabaseAdmin().rpc("audio_listen", {
      p_day: istDay(), p_who: user ? `u:${user.id}` : `d:${device}`, p_user: user?.id ?? null, p_ref: id,
      p_source: b?.source === "app" ? "app" : "web", p_member: Boolean(user && (isMember(profile) || isAdminEmail(user.email))), p_limit: NO_LIMIT,
    });
    if (error) throw new Error(error.message);
    const res = done();
    if (!known && !req.cookies.get(DEVICE_COOKIE)) { const c = deviceCookie(device); res.cookies.set(c.name, c.value, c.options); }
    return res;
  } catch (e) {
    console.error("audio heard:", e);
    return done(503);
  }
}
