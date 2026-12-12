import { NextRequest, NextResponse } from "next/server";

const LANGS = ["en", "hi", "bn"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (LANGS.includes(first)) {
    // /<lang>/ramayana/<kanda>?ed=sa(&s=3)  ->  /<lang>/ramayana/<kanda>/v/sa(/3): same page, but cacheable on the CDN.
    const m = pathname.match(/^\/(en|hi|bn)\/ramayana\/([a-z-]+)\/?$/);
    if (m) {
      const q = req.nextUrl.searchParams;
      const view = q.get("view");
      const ed = q.get("ed") ?? (view === "sanskrit" ? "sa" : view === "krittibas" ? "kb" : null);
      if (ed && /^[a-z]{2,6}$/.test(ed)) {
        const sec = q.get("s");
        const url = req.nextUrl.clone();
        url.pathname = `/${m[1]}/ramayana/${m[2]}/v/${ed}${sec && /^\d{1,4}$/.test(sec) ? `/${sec}` : ""}`;
        url.search = "";
        return NextResponse.rewrite(url);
      }
    }
    return NextResponse.next();
  }
  const pref = req.cookies.get("lang")?.value;
  const accept = req.headers.get("accept-language") ?? "";
  const lang = pref && LANGS.includes(pref) ? pref : /^bn|,\s*bn/.test(accept) ? "bn" : /^hi|,\s*hi/.test(accept) ? "hi" : "en";
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!api|_next|favicon.ico|robots.txt|.*\\.).*)"] };
