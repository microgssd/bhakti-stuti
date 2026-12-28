import { gitaManifest, lockAudio } from "@/lib/gita-audio-server";
import { authEnabled } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Which shlokas have a recording. 404 until the audio is uploaded in Admin → Audio. */
export async function GET() {
  try {
    if (authEnabled()) {
      await lockAudio();
      const m = await gitaManifest();
      if (m) return Response.json(m, { headers: { "cache-control": "public, s-maxage=300, stale-while-revalidate=86400" } });
    }
  } catch (e) {
    console.error("audio list:", e);
  }
  return Response.json({ error: "not_ready" }, { status: 404, headers: { "cache-control": "no-store" } });
}
