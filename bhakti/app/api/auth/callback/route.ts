import { NextRequest, NextResponse } from "next/server";
import { supabaseServer, authEnabled } from "@/lib/supabase/server";
import { touchProfile } from "@/lib/supabase/touch";

export const dynamic = "force-dynamic";

/** Google sends the visitor back here after they choose their account. */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const next = url.searchParams.get("next") || "/";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const code = url.searchParams.get("code");
  if (authEnabled() && code) {
    const supabase = supabaseServer();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      await touchProfile(data.user, req.headers, { force: true }).catch((e) => console.error("profile save failed", e));
    } else if (error) {
      console.error("google sign-in failed", error.message);
    }
  }
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
