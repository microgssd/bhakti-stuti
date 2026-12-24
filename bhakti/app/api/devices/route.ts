import { NextRequest, NextResponse } from "next/server";
import { authEnabled, getProfile, isMember, sessionUser, supabaseServer } from "@/lib/supabase/server";
import { deviceCookie, deviceIdFromCookies, deviceLimit, ensureDevice, FREE_DEVICES, listDevices, MEMBER_DEVICES, removeDevice } from "@/lib/devices";
import { sameOrigin } from "@/lib/member";

export const dynamic = "force-dynamic";
const noStore = { headers: { "cache-control": "no-store" } };

/** The account's devices, which one is this browser, and the limit. Works on a blocked device too. */
async function state() {
  const user = await sessionUser();
  if (!user) return null;
  const profile = await getProfile(user.id);
  const here = await deviceIdFromCookies();
  const rows = await listDevices(user.id);
  return {
    email: user.email,
    member: isMember(profile),
    limit: deviceLimit(user.email, profile),
    free: FREE_DEVICES,
    members: MEMBER_DEVICES,
    thisAllowed: rows.some((r) => r.device_id === here),
    devices: rows.map((r) => ({ id: r.id, label: r.label, created_at: r.created_at, last_seen: r.last_seen, current: r.device_id === here })),
  };
}

export async function GET() {
  if (!authEnabled()) return NextResponse.json({ enabled: false }, noStore);
  const s = await state();
  return NextResponse.json(s ? { enabled: true, ...s } : { enabled: true, signedIn: false }, noStore);
}

/**
 * Remove a device of this account ({ id }). Removing another device signs that browser out and, if this
 * browser was waiting for a free slot, registers it. Removing this browser signs it out.
 */
export async function DELETE(req: NextRequest) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "bad_origin" }, { status: 403 });
  const user = await sessionUser();
  if (!user) return NextResponse.json({ error: "signed_out" }, { status: 401 });
  const body = await req.json().catch(() => null) as { id?: unknown } | null;
  const id = typeof body?.id === "string" && /^[0-9a-f-]{36}$/.test(body.id) ? body.id : null;
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const rows = await listDevices(user.id);
  const target = rows.find((r) => r.id === id);
  if (!target) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await removeDevice(user.id, id);
  if (target.device_id === (await deviceIdFromCookies())) {
    await (await supabaseServer()).auth.signOut({ scope: "local" });
    return NextResponse.json({ ok: true, signedOut: true }, noStore);
  }
  const profile = await getProfile(user.id);
  const d = await ensureDevice(user, profile, req.headers.get("user-agent"));
  const res = NextResponse.json({ ok: true, thisAllowed: d.status === "ok" }, noStore);
  if (d.setCookie) { const c = deviceCookie(d.deviceId); res.cookies.set(c.name, c.value, c.options); }
  return res;
}
