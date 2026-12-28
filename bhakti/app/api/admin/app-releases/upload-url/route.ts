import { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/server";
import { APK_MAX_BYTES, APP_BUCKET } from "@/lib/app-release";

export const dynamic = "force-dynamic";

/** Admin: one-time link so the browser sends the APK straight to Supabase Storage (too big for the site's server). */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return Response.json({ error: "forbidden" }, { status: 403 });
  const b = await req.json().catch(() => ({}));
  const code = Number(b.versionCode);
  if (!Number.isInteger(code) || code < 1 || code > 2_100_000_000) return Response.json({ error: "Version code must be a whole number." }, { status: 400 });
  const bytes = Number(b.bytes);
  if (!(bytes > 0)) return Response.json({ error: "Choose the APK file." }, { status: 400 });
  if (bytes > APK_MAX_BYTES) {
    return Response.json({ error: `The APK is ${(bytes / 1048576).toFixed(1)} MB; storage takes at most ${(APK_MAX_BYTES / 1048576).toFixed(0)} MB a file. Build a per-device APK (--split-per-abi) or raise the limit (Supabase Pro + APP_APK_MAX_BYTES).` }, { status: 400 });
  }
  const { data: dup } = await supabaseAdmin().from("app_releases").select("id").eq("platform", "android").eq("version_code", code).maybeSingle();
  if (dup) return Response.json({ error: `Version code ${code} is already uploaded. Every release needs a higher version code.` }, { status: 400 });
  const stamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
  const { data, error } = await supabaseAdmin().storage.from(APP_BUCKET).createSignedUploadUrl(`android/${code}-${stamp}.apk`);
  if (error || !data) return Response.json({ error: error?.message ?? "upload link failed" }, { status: 500 });
  return Response.json({ bucket: APP_BUCKET, path: data.path, token: data.token });
}
