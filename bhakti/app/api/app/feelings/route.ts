import { feelingsForApp } from "@/lib/feelings";
import { listStories } from "@/lib/katha";

export const dynamic = "force-dynamic";

/** The feelings, cards, suggestions and stories for the mobile app, in all three languages. */
export async function GET() {
  return Response.json({ v: 1, feelings: feelingsForApp(await listStories()) }, { headers: { "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" } });
}
