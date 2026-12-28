import { NextRequest } from "next/server";
import { updateFor } from "@/lib/app-release";

export const dynamic = "force-dynamic";

/** The app asks on start: `?code=<its version code>` → is there a newer website release, and must it be installed. */
export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("code");
  const code = raw && /^[0-9]{1,10}$/.test(raw) ? Number(raw) : null;
  const info = await updateFor(code);
  return Response.json(
    { ...info, download: "/api/app/download" },
    { headers: { "cache-control": "public, max-age=0, s-maxage=60, stale-while-revalidate=300" } },
  );
}
