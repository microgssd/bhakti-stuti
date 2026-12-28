import { NextRequest } from "next/server";
import { authEnabled, currentUser, getProfile } from "@/lib/supabase/server";
import { bookFile } from "@/lib/books";
import { pdfResponse } from "@/lib/pdf-stamp";
import { bump } from "@/lib/member";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const READS_PER_DAY = Number(process.env.BOOK_READS_PER_DAY || 300);
const no = (status: number, error: string) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } });

/**
 * A book from "My books": ?slug=&lang=&mode=read|download. Signed-in session on a registered device only (currentUser);
 * access is worked out here (lib/books.ts) — never from anything the browser sends. Every copy is stamped with the reader.
 */
export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const slug = p.get("slug") ?? "", lang = p.get("lang") ?? "en", mode = p.get("mode") === "download" ? "download" : "read";
  if (!authEnabled() || !/^[a-z0-9-]{1,80}$/.test(slug) || !/^[a-z]{2,8}$/.test(lang)) return no(400, "bad_request");
  // Opened from our own pages only (blocks hot-linking a reader's stamped copy from another site).
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return no(403, "bad_origin");
  const user = await currentUser();
  if (!user) return no(401, "sign_in");
  try {
    if ((await bump(`book:${user.id}`)) > READS_PER_DAY) return no(429, "slow_down");
  } catch {
    return no(503, "try_later");
  }
  const r = await bookFile(user, await getProfile(user.id), slug, lang, mode);
  if (r.ok) return pdfResponse(r.bytes, r.fileName, mode === "download" ? "attachment" : "inline");
  return no(r.error === "locked" ? 403 : r.error === "limit" ? 429 : r.error === "missing" ? 503 : 404, r.error);
}
