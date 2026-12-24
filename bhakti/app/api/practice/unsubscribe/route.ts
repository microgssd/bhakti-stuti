import { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";
import { unsubOk } from "@/lib/reminder-mail";

export const dynamic = "force-dynamic";

const page = (title: string, body: string, status = 200) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>` +
      `<body style="font:17px/1.5 system-ui,sans-serif;background:#f2f0ea;color:#0e0e0e;max-width:560px;margin:12vh auto;padding:0 20px">` +
      `<h1 style="color:#c4211a">${title}</h1><p>${body}</p><p><a href="/" style="color:#0e0e0e">Bhakti-Stuti</a></p></body>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );

async function stop(req: NextRequest) {
  const u = req.nextUrl.searchParams.get("u") ?? "", t = req.nextUrl.searchParams.get("t") ?? "";
  if (!unsubOk(u, t)) return null;
  await supabaseAdmin().from("reminder_prefs").update({ email_on: false }).eq("user_id", u);
  return true;
}

/** The link in every reminder email (signed, so nobody can switch off someone else's reminders). */
export async function GET(req: NextRequest) {
  return (await stop(req))
    ? page("Reminders stopped", "You will not get reminder emails any more. You can turn them on again in My practice.")
    : page("Link not valid", "Please use the link from your latest email.", 404);
}
/** One-click unsubscribe from the mail app (RFC 8058). */
export async function POST(req: NextRequest) {
  return (await stop(req)) ? new Response("ok") : new Response("not found", { status: 404 });
}
