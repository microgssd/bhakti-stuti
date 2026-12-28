import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseServer, authEnabled, getProfile } from "@/lib/supabase/server";
import { touchProfile } from "@/lib/supabase/touch";
import { deviceCookie, ensureDevice } from "@/lib/devices";

export const dynamic = "force-dynamic";

/**
 * Google sends the visitor back here after they choose their account. This browser is registered as one of
 * the account's devices; if the account is already at its device limit, the visitor goes to the devices page.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const next = url.searchParams.get("next") || "/";
  let safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const code = url.searchParams.get("code");
  if (authEnabled() && code) {
    const supabase = await supabaseServer();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const profile = await getProfile(data.user.id);
      const device = await ensureDevice(data.user, profile, req.headers.get("user-agent")).catch((e) => { console.error("device check failed", e); return null; });
      if (device?.setCookie) { const c = deviceCookie(device.deviceId); (await cookies()).set(c.name, c.value, c.options); }
      if (device?.status === "blocked") {
        const lang = ["en", "hi", "bn"].includes(safeNext.split("/")[1]) ? safeNext.split("/")[1] : "en";
        safeNext = `/${lang}/devices?limit=1&next=${encodeURIComponent(safeNext)}`;
      } else {
        await touchProfile(data.user, req.headers, { force: true }).catch((e) => console.error("profile save failed", e));
      }
    } else if (error) {
      console.error("google sign-in failed", error.message);
    }
  }
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
