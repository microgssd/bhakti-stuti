import { NextRequest, NextResponse } from "next/server";

const LANGS = ["en", "hi", "bn"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (LANGS.includes(first)) return NextResponse.next();
  const pref = req.cookies.get("lang")?.value;
  const accept = req.headers.get("accept-language") ?? "";
  const lang = pref && LANGS.includes(pref) ? pref : /^bn|,\s*bn/.test(accept) ? "bn" : /^hi|,\s*hi/.test(accept) ? "hi" : "en";
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!api|_next|favicon.ico|robots.txt|.*\\.).*)"] };
