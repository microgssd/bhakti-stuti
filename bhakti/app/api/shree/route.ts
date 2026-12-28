import { NEXT_MARK, fallbackNext, nextSplitter } from "@/lib/ask-questions";
import { istDayNumber } from "@/lib/content";
import { NextRequest } from "next/server";
import { directGitaRefs, type Source, isVastuQuestion } from "@/lib/search";
import { pickSources, type Plan } from "@/lib/shree-sources";
import { topicRefs } from "@/lib/shree-topics";
import { answerKey, mayShare, saveAnswer, savedAnswer } from "@/lib/shree-cache";
import { isLang, LANG_NAME, type Lang } from "@/lib/i18n";
import { upcomingEkadashis, cityById, todayIn } from "@/lib/panchang";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Two AI calls (keyword step + answer) can take longer than Vercel's default limit on some plans.
export const maxDuration = 60;

import { CRISIS_REPLY, feelingIn, isCrisis } from "@/lib/feeling-help";
import { feelingPins, isFeeling } from "@/lib/feelings";
import { listStories, t3 } from "@/lib/katha";
import { sourceFor } from "@/lib/search";
import { aiAllowance, aiBudget } from "@/lib/limits";
import { sameOrigin } from "@/lib/member";
import { complete, configProblem, llmConfig, stream as llmStream, type LlmConfig, type Msg } from "@/lib/llm";
const LIMIT = Number(process.env.SHREE_AI_RATE_LIMIT || 20);

/* ---- tiny in-memory rate limit (per server instance) ---- */
const hits = new Map<string, number[]>();
function allowed(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (list.length >= LIMIT) return false;
  list.push(now);
  hits.set(ip, list);
  return true;
}
type PublicSource = Omit<Source, "text">;
const toPublic = ({ text: _t, ...rest }: Source): PublicSource => rest;

const SYSTEM = (lang: Lang) => `You are Shree AI, a gentle and knowledgeable guide on a Hindu devotional website. You answer questions about the Bhagavad Gita, the Ramayana, the Mahabharata, the Hanuman Chalisa and the other chalisas, aartis and stotras on the site, Chanakya Niti, Vastu Shastra and Ekadashi. When a source holds the full text of a chalisa, aarti or stotra, you may quote its lines exactly as given in <original>.

Rules:
- Answer ONLY from the passages inside <sources>. The best matches usually come first: choose the one to three that truly answer the question and leave the rest out. Never invent verses, verse numbers, quotations or stories.
- After each claim, cite the passage it comes from using its exact id in double square brackets, e.g. [[BG 2.47]], [[RAM 5.15]] or [[CHANAKYA 3.11]]. Use only ids that appear in <sources>. Cite at least one source whenever any is relevant.
- If the sources do not answer the question, say so honestly in one sentence, then share the closest relevant teaching from the sources, if any.
- Reply in ${LANG_NAME[lang]}${lang === "en" ? "" : ` (${lang === "hi" ? "Devanagari script" : "Bengali script"})`}, even if the sources are in English. If the user wrote in a romanised mix (e.g. Hinglish), you may answer the same way.
- You may quote a short Sanskrit line exactly as given in a source's <original> field. Do not write Sanskrit from memory.
- Keep answers warm, clear and practical: 80–220 words, short paragraphs, no headings. Respect all traditions; do not take sides between sampradayas.
- Some Chanakya Niti verses carry the social views of their era (about women, caste or birth). When you use one, say plainly that it reflects its time, and do not present it as advice for today.
- Vastu content is traditional guidance, not engineering advice. For health, legal, financial or crisis situations, gently suggest speaking to a qualified person or someone they trust.
- Ekadashi dates depend on location and tradition; when dates are provided, mention the city and suggest confirming with a local panchang.
- After the answer, on a new line write ${NEXT_MARK} and then exactly 3 short follow-up questions, one per line, that this person might naturally ask you next. Write them as the person would say them, in the same language and script as your answer, under 12 words each, each ending with "?". They must be about the subject of this answer, differ from questions already asked, and be answerable from the scriptures and topics above. No numbering and no citations in them.`;

/** Added when the person is telling us how they feel. */
const FEELING = (name: string, care: boolean, preset: boolean) => `

This person ${preset ? "chose" : "is writing about"} the feeling "${name}". For this answer:
- First write one or two warm sentences that show you understood. ${care ? "Do not hurry them out of the feeling or tell them to be positive." : "Do not lecture."}
- Then give one teaching of Krishna from the Gita and one from Chanakya Niti that truly fit what they wrote, in plain words, each with its citation. Leave out any verse that would sound cold or blaming to someone who feels this way.
- Then give 2 or 3 small, practical things they can do today, each on its own line starting with "• ". Make them fit what they wrote. These are ordinary good sense, so they need no citation, and you must not present them as scripture.
- End by suggesting one story from the sources whose id starts with STORY: name it, say in one sentence why it fits, and cite it.
- Never say that their pain is a punishment, their karma or their own fault. Never tell anyone to put up with being hurt, threatened or controlled: say they deserve to be safe and suggest telling someone they trust.
${care ? "- If it has gone on for long or is very heavy, gently suggest talking to a doctor or counsellor as well.\n" : ""}- Up to 260 words.`;
const AFTER_CRISIS = `

Earlier in this chat the person wrote something that may mean they are thinking of ending their life or hurting themselves. Stay warm and direct, ask how they are now, and encourage them to call someone they trust and Tele-MANAS (14416, free, day and night, India) or 112. Never describe any method, never argue with them, and do not suggest that suffering or death is spiritually good.`;

/** Keyword results for repeated questions (same wording) — saves an AI call. */
const planCache = new Map<string, { plan: Plan; at: number }>();
const PLAN_TTL = 7 * 86400_000;

/**
 * The keyword step turns a question in any language into English search words with their Sanskrit names.
 * It is skipped when the right passages are already known: questions asked from a verse or section page, direct Gita
 * references, Vastu questions (all Vastu notes are attached) and plain-English questions on a known subject.
 */
function needsPlanner(question: string, pageRefs: string[], hasDirectRef: boolean, vastu: boolean) {
  if (pageRefs.length || hasDirectRef || vastu) return false;
  if (/[^\u0000-\u024F\s\p{P}\p{S}\d]/u.test(question)) return true; // non-Latin script (Devanagari, Bengali…)
  return topicRefs(question).length === 0;
}

async function planSearch(cfg: LlmConfig, question: string): Promise<Plan> {
  const k = question.toLowerCase().replace(/\s+/g, " ").trim();
  const hit = planCache.get(k);
  if (hit && Date.now() - hit.at < PLAN_TTL) return hit.plan;
  try {
    const txt = await complete(cfg, {
      fast: true,
      maxTokens: 400,
      system:
        'Turn the user\'s question (any language) into English search keywords for an index of the Bhagavad Gita, Ramayana (Griffith, Dutt), Mahabharata (Ganguli), Chanakya Niti, Hanuman Chalisa and Vastu texts. Include synonyms and key Sanskrit terms in plain Latin letters (e.g. krodha anger wrath; mitra friend; dhana wealth money). Put a text in focus only when the question is about it. Reply with JSON only: {"query":"...","focus":["gita"|"ramayana"|"mahabharata"|"chanakya"|"chalisa"|"vastu"|"ekadashi"]}',
      messages: [{ role: "user", content: question }],
    });
    // Some models wrap the JSON in thinking text or code fences: try each {...} block.
    const clean = txt.replace(/<think>[\s\S]*?<\/think>/g, "");
    for (const m of clean.match(/\{[^{}]*\}/g) ?? []) {
      try {
        const json = JSON.parse(m);
        if (json.query) {
          const plan = { query: String(json.query), focus: Array.isArray(json.focus) ? json.focus.map(String) : [] };
          if (planCache.size > 1000) planCache.delete(planCache.keys().next().value as string);
          planCache.set(k, { plan, at: Date.now() });
          return plan;
        }
      } catch {}
    }
    console.warn("shree ai: keyword step returned no JSON:", txt.slice(0, 200));
  } catch (e) {
    console.warn("shree ai: keyword step failed:", String(e).slice(0, 200));
  }
  return { query: question, focus: [] };
}

function ekadashiContext(cityId: string | null): Source {
  const city = cityById(cityId);
  const list = upcomingEkadashis(todayIn(city), city, "smarta", 4);
  const fmt = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: city.tz, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const text = list
    .map((e) => `${e.name.en} Ekadashi: fast on ${e.date}; parana on ${e.parana.date}${e.parana.end ? ` between ${fmt(e.parana.start)} and ${fmt(e.parana.end)}` : ` after ${fmt(e.parana.start)}`}.`)
    .join(" ");
  return { cite: "EKADASHI", label: `Ekadashi calendar · ${city.name}`, href: "/calendar", text: `Upcoming Ekadashis for ${city.name} (Smarta rule, calculated): ${text}` };
}

export async function POST(req: NextRequest) {
  // Only our own pages may use Shree AI (stops other sites using it as a free AI service).
  if (!sameOrigin(req)) return Response.json({ error: "bad_origin" }, { status: 403 });
  if (Number(req.headers.get("content-length") ?? 0) > 20_000) return Response.json({ error: "too_large" }, { status: 413 });
  const body = await req.json().catch(() => ({}));
  const question = String(body.question ?? "").trim().slice(0, 600);
  const lang: Lang = isLang(String(body.lang)) ? (body.lang as Lang) : "en";
  const history = Array.isArray(body.history) ? body.history.slice(-4) : [];
  if (!question) return Response.json({ error: "empty" }, { status: 400 });

  const encoder = new TextEncoder();
  const ndjson = (lines: unknown[], headers: Record<string, string> = {}) =>
    new Response(lines.map((l) => JSON.stringify(l) + "\n").join(""), { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store", ...headers } });
  // Somebody in danger gets a caring reply at once: no AI, no daily limit, nothing saved.
  if (isCrisis(question)) return ndjson([{ type: "sources", sources: [] }, { type: "delta", text: CRISIS_REPLY[lang] }, { type: "next", questions: [] }, { type: "done" }]);
  const afterCrisis = history.some((m: { role?: string; content?: unknown }) => m?.role === "user" && isCrisis(String(m.content ?? "")));

  const cfg = llmConfig();
  const problem = configProblem(cfg);
  if (problem) {
    console.error("shree ai not configured:", problem);
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!allowed(ip)) return Response.json({ error: "rate_limited" }, { status: 429 });
  const allowance = await aiAllowance(ip);
  if (!allowance.ok) return Response.json({ error: "daily_limit", signedIn: allowance.signedIn, member: allowance.member, limit: allowance.limit }, { status: 429 });
  // Members see how many questions are left today.
  const leftHeaders: Record<string, string> = allowance.member ? { "x-shree-left": String(Math.max(0, allowance.limit - allowance.used)), "x-shree-limit": String(allowance.limit) } : {};

  const pageRefs: string[] = (Array.isArray(body.refs) ? body.refs : []).slice(0, 3).map((r: unknown) => String(r).slice(0, 20));
  const dated = /ekadash|एकादशी|একাদশী|parana|पारण|পারণ|today|tomorrow|आज|कल |আজ|কাল /i.test(question);
  // Chosen on the page ("How do you feel?"), or plain from what the person wrote about themselves.
  const chosen = isFeeling(body.feeling) ? body.feeling : null;
  const feeling = chosen ?? (pageRefs.length ? null : feelingIn(question));
  const pins = feeling ? feelingPins(feeling) : null;
  const key = history.length === 0 && !dated && mayShare(question) ? answerKey(cfg.model, lang, feeling ? [`feel:${feeling}`] : pageRefs, question) : null;
  const hit = key ? await savedAnswer(key) : null;
  if (hit) return ndjson([{ type: "sources", sources: hit.sources }, { type: "delta", text: hit.text }, { type: "next", questions: hit.next }, { type: "done" }], leftHeaders);

  // Sent as the usual "busy" answer, which every version of the website and the app can show.
  if (!(await aiBudget(allowance.member))) return ndjson([{ type: "error", reason: "busy" }], leftHeaders);

  // A page can say which passage the question is about ("RAM 5.15", "HC 12"...), so it is always in the sources.
  const gitaRefs = pageRefs.length ? [] : directGitaRefs(question);
  const plan: Plan = !pins && needsPlanner(question, pageRefs, gitaRefs.length > 0, isVastuQuestion(question))
    ? await planSearch(cfg, question)
    : { query: question, focus: [] };
  const wantsDates = plan.focus.includes("ekadashi") || /ekadash|एकादशी|একাদশী|parana|पारण|পারণ/i.test(question);
  let sources: Source[] = pickSources(question, plan, pageRefs, wantsDates ? [ekadashiContext(body.city ?? null)] : []);
  if (pins) {
    const library = new Map((await listStories()).map((s) => [s.slug, s]));
    const first = istDayNumber() % pins.stories.length;
    const tales = [...pins.stories.slice(first), ...pins.stories.slice(0, first)].slice(0, 3).flatMap((slug): Source[] => {
      const s = library.get(slug);
      return s ? [{ cite: `STORY ${slug}`, label: t3(s.title, lang), href: `/katha/${slug}`, text: s.summary.en }] : [];
    });
    const verses = pins.refs.map((c) => sourceFor(c)).filter(Boolean) as Source[];
    const own = new Set(verses.map((s) => s.cite));
    // What the person wrote may touch on something else too, so two passages for their own words stay. Twelve in all: older apps read only that many.
    sources = [...verses, ...sources.filter((s) => !own.has(s.cite) && /^(BG|CHANAKYA) /.test(s.cite)).slice(0, 2), ...tales];
  }

  const sourceBlock = sources
    .map((s) => `<source id="${s.cite}" label="${s.label}">${s.original ? `<original>${s.original}</original>` : ""}<text>${s.text}</text></source>`)
    .join("\n");

  const messages: Msg[] = [
    ...history
      .filter((m: { role?: string; content?: string }) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .map((m: { role: "user" | "assistant"; content: string }) => ({ role: m.role, content: m.content.slice(0, 2000) })),
    { role: "user", content: `<sources>\n${sourceBlock}\n</sources>\n\nQuestion: ${question}` },
  ];

  const stream = new ReadableStream({
    async start(controller) {
      const send = (o: unknown) => controller.enqueue(encoder.encode(JSON.stringify(o) + "\n"));
      const pub = sources.map(toPublic);
      send({ type: "sources", sources: pub });
      let full = "";
      const split = nextSplitter();
      const show = (text: string) => { if (text) { full += text; send({ type: "delta", text }); } };
      try {
        for await (const text of llmStream(cfg, { system: SYSTEM(lang) + (pins ? FEELING(pins.name, pins.care, !!chosen) : "") + (afterCrisis ? AFTER_CRISIS : ""), messages, maxTokens: pins ? 1500 : 1100 })) show(split.push(text));
        const { rest, next: made } = split.end();
        show(rest);
        const asked = [...history.filter((m: { role?: string }) => m?.role === "user").map((m: { content?: unknown }) => String(m.content ?? "")), question];
        const cited = pub.map((s) => s.cite).filter((c) => full.includes(`[[${c}]]`));
        const fresh = made.filter((q) => !asked.some((a) => a.trim().toLowerCase() === q.toLowerCase()));
        const next = fresh.length ? fresh : fallbackNext(cited.length ? cited : pub.map((s) => s.cite), asked, lang, istDayNumber());
        send({ type: "next", questions: next });
        // Kept only when it is a whole answer that names its verse.
        if (key && !wantsDates && cited.length && full.length > 80) await saveAnswer(key, lang, { sources: pub, text: full, next });
        send({ type: "done" });
      } catch (e) {
        console.error("shree ai error", e);
        const msg = String((e as Error)?.message ?? e);
        // Tell the visitor something useful without leaking details.
        const reason = /fetch failed|ECONNREFUSED|ENOTFOUND|ETIMEDOUT|timeout|aborted/i.test(msg) ? "unreachable" : /401|authentication|invalid.*key/i.test(msg) ? "auth" : /credit|billing|402/i.test(msg) ? "credits" : /404|not_found|model/i.test(msg) ? "model" : /429|rate/i.test(msg) ? "busy" : "other";
        send({ type: "error", reason });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store", ...leftHeaders } });
}
