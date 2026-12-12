import type { NextRequest } from "next/server";
import type { User } from "@supabase/supabase-js";
import { authEnabled, currentUser, getProfile, isMember, supabaseAdmin, type Profile } from "./supabase/server";

/** India date, YYYY-MM-DD. */
export const istDay = (offsetDays = 0) => new Date(Date.now() + 5.5 * 3600_000 + offsetDays * 86400_000).toISOString().slice(0, 10);

/**
 * The visitor, if signed in AND a member right now. Membership is read from the database on every call
 * (member_until is only ever written by the payment webhook / verified checkout), never from the browser.
 */
export async function currentMember(): Promise<{ user: User; profile: Profile } | null> {
  if (!authEnabled()) return null;
  const user = await currentUser();
  if (!user) return null;
  const profile = await getProfile(user.id);
  return profile && isMember(profile) ? { user, profile } : null;
}

/**
 * Writes must come from our own pages. Browsers always send Origin on POST/DELETE fetches;
 * a request from another site (or a script without Origin) is refused.
 */
export function sameOrigin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    const o = new URL(origin);
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "";
    return o.host === host;
  } catch {
    return false;
  }
}

/** Per-member daily counter (India day) in the existing usage table. Returns the count after this call. */
export async function bump(key: string, day = istDay()) {
  const { data, error } = await supabaseAdmin().rpc("bump_ai_usage", { p_key: key, p_day: day });
  if (error) throw new Error(`usage counter: ${error.message}`);
  return Number(data);
}

/** Write budget per member per day across all practice features — far above normal use, stops scripted abuse. */
export const WRITE_BUDGET = Number(process.env.MEMBER_WRITE_BUDGET || 1500);

type Guard = { ok: true; user: User; profile: Profile } | { ok: false; res: Response };
const deny = (status: number, error: string) => ({ ok: false as const, res: Response.json({ error }, { status, headers: { "cache-control": "no-store" } }) });

/** Every member write route starts here: same site → signed in → member → within today's write budget. */
export async function memberWrite(req: NextRequest): Promise<Guard> {
  if (!sameOrigin(req)) return deny(403, "bad_origin");
  const m = await currentMember();
  if (!m) return deny(403, "members_only");
  try {
    if ((await bump(`w:${m.user.id}`)) > WRITE_BUDGET) return deny(429, "slow_down");
  } catch (e) {
    console.error(e);
    return deny(503, "try_later");
  }
  return { ok: true, ...m };
}

/**
 * Writes any signed-in account may make (japa counts, Gyan Pariksha): same site → signed in on a
 * registered device → within a daily budget. `member` tells the route whether members-only parts apply.
 */
export async function userWrite(req: NextRequest, budget = WRITE_BUDGET): Promise<Guard | { ok: false; res: Response }> {
  if (!sameOrigin(req)) return deny(403, "bad_origin");
  if (!authEnabled()) return deny(403, "sign_in");
  const user = await currentUser();
  if (!user) return deny(401, "sign_in");
  const profile = await getProfile(user.id);
  if (!profile) return deny(401, "sign_in");
  try {
    if ((await bump(`u:${user.id}`)) > budget) return deny(429, "slow_down");
  } catch (e) {
    console.error(e);
    return deny(503, "try_later");
  }
  return { ok: true, user, profile };
}

/** Read routes: signed-in member only (no write budget). */
export async function memberRead(): Promise<Guard> {
  const m = await currentMember();
  return m ? { ok: true, ...m } : deny(403, "members_only");
}

/** Body as JSON, refusing anything over `max` bytes. */
export async function readJson<T = Record<string, unknown>>(req: NextRequest, max = 16_000): Promise<T | null> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > max) return null;
  const text = await req.text();
  if (text.length > max) return null;
  try { return JSON.parse(text) as T; } catch { return null; }
}

export const ok = (body: unknown = { ok: true }) => Response.json(body, { headers: { "cache-control": "no-store" } });
export const bad = (error = "bad_request", status = 400) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } });

/** Text from a member: trimmed, control characters removed, length-limited. */
export const cleanText = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : "";

/** Visitor IP as Vercel reports it. */
export const ipOf = (req: NextRequest) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";

/** Same-site + per-network daily cap for public actions that cost an outside API call (checkout, subscribe). */
export async function publicAction(req: NextRequest, bucket: string, max: number): Promise<Response | null> {
  if (!sameOrigin(req)) return Response.json({ error: "bad_origin" }, { status: 403 });
  try {
    if ((await bump(`${bucket}:${ipOf(req)}`)) > max) return Response.json({ error: "slow_down" }, { status: 429 });
  } catch (e) {
    console.error(e);
  }
  return null;
}
