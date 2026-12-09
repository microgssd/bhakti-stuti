import { NextRequest, NextResponse } from "next/server";
import { authEnabled, currentUser, getProfile, isMember } from "@/lib/supabase/server";
import { isPdfLang, memberDownloadUrl } from "@/lib/pdf-shop";
import { isLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/**
 * Members download free. Every check happens here on the server, from the session cookie:
 * signed in → profile → member_until in the future → book is members-included → 2-minute signed link.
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
  const url = await memberDownloadUrl(slug, file);
  if (!url) return go(`/${lang}/shop`);
  return NextResponse.redirect(url);
}
