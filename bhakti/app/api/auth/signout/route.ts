import { NextRequest, NextResponse } from "next/server";
import { supabaseServer, authEnabled } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  if (authEnabled()) await supabaseServer().auth.signOut();
  const next = req.nextUrl.searchParams.get("next") || "/";
  return NextResponse.redirect(new URL(next.startsWith("/") ? next : "/", req.nextUrl.origin), { status: 303 });
}
