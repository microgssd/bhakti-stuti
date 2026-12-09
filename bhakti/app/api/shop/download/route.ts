import { NextRequest, NextResponse } from "next/server";
import { downloadForToken, MAX_DOWNLOADS, pdfCheckoutEnabled } from "@/lib/pdf-shop";

export const dynamic = "force-dynamic";

const page = (title: string, body: string, status: number) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>` +
      `<body style="font:17px/1.5 system-ui,sans-serif;background:#f2f0ea;color:#0e0e0e;max-width:560px;margin:12vh auto;padding:0 20px">` +
      `<h1 style="color:#c4211a">${title}</h1><p>${body}</p><p><a href="/" style="color:#0e0e0e">Bhakti-Stuti</a></p></body>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );

/** Buyer's personal download link (emailed and shown after payment) → short-lived signed file link. */
export async function GET(req: NextRequest) {
  const t = req.nextUrl.searchParams.get("t") ?? "";
  if (!pdfCheckoutEnabled() || !/^[A-Za-z0-9_-]{20,64}$/.test(t)) return page("Link not valid", "Please check the link in your email.", 404);
  const r = await downloadForToken(t);
  if ("url" in r) return NextResponse.redirect(r.url);
  if (r.error === "limit") return page("Download limit reached", `This link has been used ${MAX_DOWNLOADS} times. Reply to your purchase email and we will send a new one.`, 429);
  if (r.error === "missing") return page("File is being updated", "Please try again in a few minutes.", 503);
  return page("Link not valid", "Please check the link in your email.", 404);
}
