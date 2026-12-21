import type { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isServiceCaller, stopRazorpay } from "@/lib/lifetime";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Supabase → website, server to server only: someone bought Lifetime in an app, so stop their website (Razorpay)
 * monthly renewal — only the website holds the Razorpay keys. The caller must hold a Supabase secret key.
 */
export async function POST(req: NextRequest) {
  if (!(await isServiceCaller(req.headers.get("authorization")))) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const uid = typeof b.user_id === "string" && UUID.test(b.user_id) ? b.user_id : null;
  if (!uid || b.action !== "stop_razorpay") return Response.json({ error: "bad_request" }, { status: 400 });
  const { data: p } = await supabaseAdmin().from("profiles").select("subscription_status").eq("id", uid).maybeSingle();
  if (p?.subscription_status !== "lifetime") return Response.json({ error: "not_lifetime" }, { status: 409 });
  try {
    await stopRazorpay(uid);
  } catch (e) {
    console.error("internal stop razorpay", e);
    return Response.json({ error: "razorpay" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
