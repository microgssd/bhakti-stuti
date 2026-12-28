import { NextRequest, NextResponse } from "next/server";
import { authEnabled, getProfile, isAdminEmail, isMember, sessionUser } from "@/lib/supabase/server";
import { touchProfile } from "@/lib/supabase/touch";
import { deviceCookie, ensureDevice } from "@/lib/devices";
import { appleRenewing } from "@/lib/lifetime";
import { membershipSource } from "@/lib/membership";

export const dynamic = "force-dynamic";

/**
 * Who is signed in (for the header), and a throttled last-seen / location update.
 * Also registers this browser as one of the account's devices when there is room (free: 1, members: 3);
 * when the account is at its limit, this browser is reported as blocked and treated as signed out.
 */
export async function GET(req: NextRequest) {
  const noStore = { headers: { "cache-control": "no-store" } };
  if (!authEnabled()) return NextResponse.json({ enabled: false }, noStore);
  const user = await sessionUser();
  if (!user) return NextResponse.json({ enabled: true, user: null }, noStore);
  const profile = await getProfile(user.id);
  const device = await ensureDevice(user, profile, req.headers.get("user-agent"));
  const meta = user.user_metadata ?? {};
  const who = { email: user.email, name: meta.full_name ?? meta.name ?? user.email, avatar: meta.avatar_url ?? meta.picture ?? null };
  let res: NextResponse;
  if (device.status === "blocked") {
    res = NextResponse.json({ enabled: true, user: null, deviceBlocked: { email: user.email, limit: device.limit, count: device.count, member: isMember(profile) } }, noStore);
  } else {
    await touchProfile(user, req.headers, { lastSeen: profile?.last_seen }).catch(() => {});
    res = NextResponse.json({
      enabled: true,
      user: who,
      member: isMember(profile),
      memberUntil: profile?.member_until ?? null,
      memberSince: profile?.member_since ?? null,
      status: profile?.subscription_status ?? null,
      source: membershipSource(profile?.subscription_status, profile?.razorpay_subscription_id),
      lifetime: profile?.subscription_status === "lifetime",
      // A Lifetime member whose App Store monthly plan still renews must cancel it there (only they can).
      appleRenewing: profile?.subscription_status === "lifetime" ? await appleRenewing(user.id).catch(() => false) : false,
      admin: isAdminEmail(user.email),
      deviceLimit: device.limit,
      deviceRegistered: device.registered,
    }, noStore);
  }
  if (device.setCookie) { const c = deviceCookie(device.deviceId); res.cookies.set(c.name, c.value, c.options); }
  return res;
}
