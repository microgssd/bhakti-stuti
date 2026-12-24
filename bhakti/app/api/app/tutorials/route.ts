import { listTutorials } from "@/lib/tutorials";

export const dynamic = "force-dynamic";

/** The tutorial topics for the mobile app, with a YouTube id for each language. */
export async function GET() {
  const items = (await listTutorials()).map(({ id, grp, title, about, steps, videos }) => ({ id, grp, title, about, steps, videos }));
  return Response.json({ v: 1, items }, { headers: { "cache-control": "public, max-age=0, s-maxage=60, stale-while-revalidate=600" } });
}
