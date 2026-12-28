import { audioShelves } from "@/lib/audio-books";

export const dynamic = "force-dynamic";

/** Which verses have a recording and where the files are; used by the website and the app. */
export async function GET() {
  const s = await audioShelves();
  const all = s.gita && s.chanakya;
  return Response.json(s, { headers: { "cache-control": all ? "public, s-maxage=600, stale-while-revalidate=86400" : "public, s-maxage=30" } });
}
