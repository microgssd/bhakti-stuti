import { authEnabled, currentUser, getProfile } from "@/lib/supabase/server";
import { libraryFor } from "@/lib/books";

export const dynamic = "force-dynamic";

/** Slugs of the books this signed-in account can open (bought anywhere, membership, admin) — so the shop shows "Read" instead of "Buy". */
export async function GET() {
  const h = { "cache-control": "private, no-store" };
  if (!authEnabled()) return Response.json({ slugs: [] }, { headers: h });
  const user = await currentUser();
  if (!user) return Response.json({ slugs: [] }, { headers: h });
  const lib = await libraryFor(user, await getProfile(user.id));
  return Response.json({ slugs: lib.map((b) => b.book.slug) }, { headers: h });
}
