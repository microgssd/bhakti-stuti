import { NextRequest, NextResponse } from "next/server";
import { supabaseServer, authEnabled, sessionUser } from "@/lib/supabase/server";
import { forgetThisDevice } from "@/lib/devices";

export const dynamic = "force-dynamic";

/** Sign out, and free this browser's device slot so the account can be used on another device. */
export async function POST(req: NextRequest) {
  if (authEnabled()) {
    const user = await sessionUser();
    if (user) await forgetThisDevice(user.id).catch((e) => console.error("forget device failed", e));
    await (await supabaseServer()).auth.signOut({ scope: "local" });
  }
  const next = req.nextUrl.searchParams.get("next") || "/";
  return NextResponse.redirect(new URL(next.startsWith("/") && !next.startsWith("//") ? next : "/", req.nextUrl.origin), { status: 303 });
}
