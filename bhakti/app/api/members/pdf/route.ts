import { NextRequest, NextResponse } from "next/server";
import { authEnabled, currentUser, getProfile, isMember } from "@/lib/supabase/server";
import { isPdfLang, memberDownload } from "@/lib/pdf-shop";
import { pdfResponse } from "@/lib/pdf-stamp";
import { isLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Members download free. Every check happens here on the server, from the session cookie:
 * signed in → profile → member_until in the future → book is members-included → a copy stamped with the member's details, sent directly.
 */
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  const file = req.nextUrl.searchParams.get("file") ?? req.nextUrl.searchParams.get("lang") ?? "en";
  const site = req.nextUrl.searchParams.get("site") ?? "en";
  const lang = isLang(site) ? site : "en";
  const go = (path: string) => NextResponse.redirect(new URL(path, req.nextUrl.origin));
  if (!authEnabled() || !/^[a-z0-9-]{1,80}$/.test(slug) || !isPdfLang(file)) return go(`/${lang}/shop`);
  const user = await currentUser();
  if (!user) return go(`/${lang}/membership`);
  if (!isMember(await getProfile(user.id))) return go(`/${lang}/membership`);
  const d = await memberDownload(slug, file, { id: user.id, email: user.email ?? null });
  if (!d) return go(`/${lang}/shop`);
  return pdfResponse(d.bytes, d.fileName);
}
