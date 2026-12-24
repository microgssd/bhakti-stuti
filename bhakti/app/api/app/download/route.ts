import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { apkUrl, latestRelease } from "@/lib/app-release";
import { ipOf, istDay } from "@/lib/member";
import { supabaseAdmin } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Always the newest published APK. No release yet → the app page, which says so.
 * Counts the download for Admin: one per visitor, version and day (a repeated tap is not a second download).
 * The visitor is stored only as a hash that changes daily, never as an address.
 */
export async function GET(req: NextRequest) {
  const r = await latestRelease();
  const ua = req.headers.get("user-agent") ?? "";
  const human = !/bot|crawl|spider|preview|facebookexternalhit|whatsapp|telegram|curl|wget/i.test(ua) && !/prefetch/i.test(req.headers.get("sec-purpose") ?? req.headers.get("purpose") ?? "");
  if (r && human) {
    try {
      const day = istDay();
      const visitor = createHash("sha256").update(`${day}|${ipOf(req)}|${ua}|${process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`).digest("hex").slice(0, 32);
      await supabaseAdmin().from("app_downloads").upsert(
        { day, visitor, version_code: r.version_code, version_name: r.version_name, bytes: r.bytes, country: req.headers.get("x-vercel-ip-country") },
        { onConflict: "day,visitor,version_code", ignoreDuplicates: true },
      );
    } catch (e) {
      console.error("download count:", e); // counting must never stop a download
    }
  }
  return new Response(null, { status: 302, headers: { location: r ? apkUrl(r) : `${SITE_URL}/en/app`, "cache-control": "no-store" } });
}

/** Link checks (HEAD) are not downloads. */
export async function HEAD() {
  const r = await latestRelease();
  return new Response(null, { status: 302, headers: { location: r ? apkUrl(r) : `${SITE_URL}/en/app`, "cache-control": "no-store" } });
}
