import { NextRequest } from "next/server";
import { bad, ok, readJson, userWrite } from "@/lib/member";
import { submitTest } from "@/lib/quiz";
import { isLang, type Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

/** Scores a test on the server from the signed token; the browser only sends the chosen option per question. */
export async function POST(req: NextRequest) {
  const g = await userWrite(req, 400);
  if (!g.ok) return g.res;
  const b = await readJson<{ token?: unknown; answers?: unknown; lang?: unknown }>(req, 6000);
  if (!b) return bad();
  const lang = (typeof b.lang === "string" && isLang(b.lang) ? b.lang : "en") as Lang;
  const r = await submitTest(g.user.id, b.token, b.answers, lang);
  if ("error" in r) return bad(r.error, r.error === "try_later" ? 503 : 400);
  return ok(r);
}
