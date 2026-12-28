/**
 * Device limit. Free accounts can be signed in on 1 device at a time, members on 3.
 *
 * Each browser gets a random id in an httpOnly cookie. A signed-in session only counts as signed in
 * (currentUser) when that browser's id is registered for the account in public.user_devices — a table only
 * the server can read or write. Devices are registered at Google sign-in and by /api/me (for sessions that
 * existed before this rule), and only while the account is under its limit. Removing a device (from
 * /devices) signs that browser out on its next request.
 */
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { isAdminEmail, isMember, supabaseAdmin, type Profile } from "./supabase/server";

export const DEVICE_COOKIE = "bs_device";
const ID_RE = /^[a-f0-9]{32}$/;
const num = (v: string | undefined, d: number) => (Number(v) > 0 ? Math.floor(Number(v)) : d);
export const FREE_DEVICES = num(process.env.DEVICE_LIMIT_FREE, 1);
export const MEMBER_DEVICES = num(process.env.DEVICE_LIMIT_MEMBER, 3);
const ADMIN_DEVICES = 10;

export const deviceLimit = (email: string | null | undefined, profile: Pick<Profile, "member_until"> | null) =>
  isAdminEmail(email) ? ADMIN_DEVICES : isMember(profile) ? MEMBER_DEVICES : FREE_DEVICES;

/** This browser's device id from its cookie (null when missing or malformed). */
export async function deviceIdFromCookies(): Promise<string | null> {
  try {
    const v = (await cookies()).get(DEVICE_COOKIE)?.value ?? "";
    return ID_RE.test(v) ? v : null;
  } catch {
    return null;
  }
}
export const newDeviceId = () => randomBytes(16).toString("hex");
export const deviceCookie = (id: string) => ({
  name: DEVICE_COOKIE, value: id,
  options: { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: 60 * 60 * 24 * 400 },
});

/** "Chrome on Windows" from a user agent. */
export function deviceLabel(ua: string | null): string {
  const s = ua ?? "";
  const os = /iPhone/.test(s) ? "iPhone" : /iPad/.test(s) ? "iPad" : /Android/.test(s) ? "Android" : /Windows/.test(s) ? "Windows" : /Mac OS X|Macintosh/.test(s) ? "Mac" : /CrOS/.test(s) ? "Chromebook" : /Linux/.test(s) ? "Linux" : "";
  const br = /Edg\//.test(s) ? "Edge" : /OPR\/|Opera/.test(s) ? "Opera" : /SamsungBrowser/.test(s) ? "Samsung Internet" : /Firefox\//.test(s) ? "Firefox" : /CriOS|Chrome\//.test(s) ? "Chrome" : /Safari\//.test(s) ? "Safari" : "";
  return [br || "Browser", os && `on ${os}`].filter(Boolean).join(" ").slice(0, 60);
}

/** Is this browser one of the account's registered devices? */
export async function deviceAllowed(userId: string, deviceId: string | null): Promise<boolean> {
  if (!deviceId) return false;
  const { data, error } = await supabaseAdmin().from("user_devices").select("id").eq("user_id", userId).eq("device_id", deviceId).maybeSingle();
  if (error) {
    // Table missing (migration not run yet) or database hiccup: don't lock everyone out.
    console.error("device check failed:", error.message);
    return true;
  }
  return Boolean(data);
}

export type DeviceRow = { id: string; device_id: string; label: string | null; created_at: string; last_seen: string };
export async function listDevices(userId: string): Promise<DeviceRow[]> {
  const { data } = await supabaseAdmin().from("user_devices").select("id, device_id, label, created_at, last_seen").eq("user_id", userId).order("last_seen", { ascending: false });
  return (data as DeviceRow[]) ?? [];
}

export type EnsureResult =
  | { status: "ok"; deviceId: string; setCookie: boolean; registered: boolean; limit: number }
  | { status: "blocked"; deviceId: string; setCookie: boolean; limit: number; count: number };

/**
 * Register this browser for the account if it isn't yet and the account is under its limit.
 * Also trims extra devices when the limit went down (membership ended): the most recently used ones stay,
 * this browser first.
 */
export async function ensureDevice(user: User, profile: Profile | null, ua: string | null): Promise<EnsureResult> {
  const existing = await deviceIdFromCookies();
  const deviceId = existing ?? newDeviceId();
  const setCookie = !existing;
  const limit = deviceLimit(user.email, profile);
  const db = supabaseAdmin().from("user_devices");
  const { data: rows, error } = await db.select("id, device_id, last_seen").eq("user_id", user.id).order("last_seen", { ascending: false });
  if (error) {
    console.error("device list failed:", error.message);
    return { status: "ok", deviceId, setCookie, registered: false, limit };
  }
  const list = rows ?? [];
  const mine = list.find((r) => r.device_id === deviceId);
  if (mine) {
    if (list.length > limit) {
      const keep = new Set([mine.id, ...list.filter((r) => r.id !== mine.id).slice(0, limit - 1).map((r) => r.id)]);
      const drop = list.filter((r) => !keep.has(r.id)).map((r) => r.id);
      if (drop.length) await supabaseAdmin().from("user_devices").delete().in("id", drop);
    }
    if (Date.now() - new Date(mine.last_seen).getTime() > 30 * 60_000) {
      await supabaseAdmin().from("user_devices").update({ last_seen: new Date().toISOString(), label: deviceLabel(ua) }).eq("id", mine.id);
    }
    return { status: "ok", deviceId, setCookie, registered: false, limit };
  }
  if (list.length >= limit) return { status: "blocked", deviceId, setCookie, limit, count: list.length };
  const { error: insErr } = await supabaseAdmin().from("user_devices").insert({ user_id: user.id, device_id: deviceId, label: deviceLabel(ua) });
  if (insErr && !/duplicate/i.test(insErr.message)) console.error("device insert failed:", insErr.message);
  return { status: "ok", deviceId, setCookie, registered: true, limit };
}

/** Remove one of the account's devices (by row id). Returns whether a row was removed. */
export async function removeDevice(userId: string, rowId: string): Promise<boolean> {
  const { data } = await supabaseAdmin().from("user_devices").delete().eq("user_id", userId).eq("id", rowId).select("id");
  return Boolean(data?.length);
}

/** Free this browser's slot (on sign-out). */
export async function forgetThisDevice(userId: string) {
  const id = await deviceIdFromCookies();
  if (id) await supabaseAdmin().from("user_devices").delete().eq("user_id", userId).eq("device_id", id);
}
