import { NextRequest } from "next/server";
import { allVastu, type Source } from "@/lib/search";
import { bad, bump, memberWrite, ok, readJson } from "@/lib/member";
import { aiAllowance, aiBudget } from "@/lib/limits";
import { complete, configProblem, llmConfig } from "@/lib/llm";
import { isLang, LANG_NAME, type Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const CHECKS_PER_DAY = 5;
const DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW", "C"];
const ROOMS = ["entrance", "kitchen", "master_bedroom", "bedroom", "puja", "toilet", "living", "study", "staircase", "water_tank", "dining", "balcony"];

const SYSTEM = (lang: Lang) => `You are Shree AI's Vastu helper on a Hindu devotional website. A member describes where each room of their home is (directions as seen from the centre of the home).
Using ONLY the Vastu notes inside <sources>, go room by room: say whether the placement is favourable, neutral or not ideal, and for anything not ideal give 1–2 simple, low-cost remedies from the sources (no demolition advice). Cite each point with the source id in double square brackets, e.g. [[VASTU kitchen]]. Use only ids that appear in <sources>.
End with a two-line summary of what to do first. Say clearly once that this is traditional guidance, not structural or engineering advice. 200–420 words, short lines, no # headings.
Reply in ${LANG_NAME[lang]}${lang === "en" ? "" : ` (${lang === "hi" ? "Devanagari" : "Bengali"} script)`}.`;

/**
 * Members' Vastu check from a simple room-by-direction form (no image upload: cheaper, private, and works with every AI provider).
 * At most 5 a day, and each counts as 2 of the day's 50 Shree AI questions.
 */
export async function POST(req: NextRequest) {
  const g = await memberWrite(req);
  if (!g.ok) return g.res;
  const b = await readJson<{ facing?: unknown; rooms?: unknown; lang?: unknown; type?: unknown }>(req, 2000);
  if (!b || typeof b.rooms !== "object" || !b.rooms) return bad();
  const facing = DIRS.slice(0, 8).includes(String(b.facing)) ? String(b.facing) : null;
  const kind = b.type === "flat" ? "flat / apartment" : b.type === "shop" ? "shop / office" : "independent house";
  const rooms = Object.entries(b.rooms as Record<string, unknown>)
    .filter(([k, v]) => ROOMS.includes(k) && DIRS.includes(String(v)))
    .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`);
  const lang: Lang = isLang(String(b.lang)) ? (b.lang as Lang) : "en";
  if (!facing || rooms.length < 2) return bad();

  const cfg = llmConfig();
  if (configProblem(cfg)) return bad("not_configured", 503);
  if ((await bump(`vastu:${g.user.id}`)) > CHECKS_PER_DAY) return bad("vastu_limit", 429);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!(await aiAllowance(ip, 2)).ok) return bad("daily_limit", 429);
  if (!(await aiBudget(true, 2))) return bad("try_later", 503);

  const sources: Source[] = allVastu();
  const block = sources.map((s) => `<source id="${s.cite}" label="${s.label}"><text>${s.text}</text></source>`).join("\n");
  const ask = `<sources>\n${block}\n</sources>\n\nHome type: ${kind}. Main door faces: ${facing}.\nRooms (direction from the centre):\n${rooms.join("\n")}`;
  try {
    const text = (await complete(cfg, { system: SYSTEM(lang), messages: [{ role: "user", content: ask }], maxTokens: 1400 }))
      .replace(/<think>[\s\S]*?<\/think>/g, "").trim();
    return ok({ ok: true, text, sources: sources.map(({ text: _t, ...rest }) => rest) });
  } catch (e) {
    console.error("vastu check:", String(e).slice(0, 200));
    return bad("try_later", 503);
  }
}
