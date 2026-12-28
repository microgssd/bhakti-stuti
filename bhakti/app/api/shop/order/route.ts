import { NextRequest } from "next/server";
import { currentUser } from "@/lib/supabase/server";
import { createPdfOrder, isPdfLang, pdfCheckoutEnabled } from "@/lib/pdf-shop";
import { isLang } from "@/lib/i18n";

import { publicAction } from "@/lib/member";
export const dynamic = "force-dynamic";

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i;

/** Start buying one PDF in one language. Price is read from the database. */
export async function POST(req: NextRequest) {
  const blocked = await publicAction(req, "checkout", 30);
  if (blocked) return blocked;
  if (!pdfCheckoutEnabled()) return Response.json({ error: "not_configured" }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const slug = String(b.slug ?? ""), lang = b.lang, siteLang = isLang(b.siteLang) ? b.siteLang : "en";
  if (!/^[a-z0-9-]{1,80}$/.test(slug) || !isPdfLang(lang)) return Response.json({ error: "bad_request" }, { status: 400 });
  const user = await currentUser();
  const email = String(user?.email ?? b.email ?? "").trim().toLowerCase();
  if (!EMAIL.test(email)) return Response.json({ error: "email" }, { status: 400 });
  try {
    return Response.json(await createPdfOrder({ slug, lang, email, userId: user?.id ?? null, siteLang }));
  } catch (e) {
    const msg = String((e as Error).message);
    if (msg === "not_available" || msg === "free_item") return Response.json({ error: msg }, { status: 404 });
    console.error("pdf order failed", e);
    return Response.json({ error: "failed" }, { status: 502 });
  }
}
