import { apkUrl, latestRelease } from "@/lib/app-release";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Always the newest published APK. No release yet → the app page, which says so. */
export async function GET() {
  const r = await latestRelease();
  const to = r ? apkUrl(r) : `${SITE_URL}/en/app`;
  return new Response(null, { status: 302, headers: { location: to, "cache-control": "no-store" } });
}
