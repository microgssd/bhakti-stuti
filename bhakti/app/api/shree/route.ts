import { NEXT_MARK, fallbackNext, nextSplitter } from "@/lib/ask-questions";
import { istDayNumber } from "@/lib/content";
import { pathSourcesFor } from "@/lib/path-texts";
import { asksChanakya, chanakyaFallback, chanakyaSourcesFor } from "@/lib/chanakya";
import { NextRequest } from "next/server";
import { search, sourceFor, directGitaRefs, type Source, allVastu, isVastuQuestion } from "@/lib/search";
import { isLang, LANG_NAME, type Lang } from "@/lib/i18n";
import { upcomingEkadashis, cityById, todayIn } from "@/lib/panchang";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Two AI calls (keyword step + answer) can take longer than Vercel's default limit on some plans.
export const maxDuration = 60;

import { aiAllowance } from "@/lib/limits";
import { sameOrigin } from "@/lib/member";
import { complete, configProblem, llmConfig, stream as llmStream, type LlmConfig, type Msg } from "@/lib/llm";
const LIMIT = Number(process.env.SHREE_AI_RATE_LIMIT || 20);

/* ---- tiny in-memory rate limit + answer cache (per server instance) ---- */
const hits = new Map<string, number[]>();
function allowed(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (list.length >= LIMIT) return false;
  list.push(now);
  hits.set(ip, list);
  return true;
}
type Cached = { sources: PublicSource[]; text: string; next: string[]; at: number };
const cache = new Map<string, Cached>();
const cacheKey = (lang: string, q: string) => `${lang}|${q.trim().toLowerCase().replace(/\s+/g, " ")}`;

type PublicSource = Omit<Source, "text">;
const toPublic = ({ text: _t, ...rest }: Source): PublicSource => rest;

const SYSTEM = (lang: Lang) => `You are Shree AI, a gentle and knowledgeable guide on a Hindu devotional website. You answer questions about the Bhagavad Gita, the Ramayana, the Mahabharata, the Hanuman Chalisa and the other chalisas, aartis and stotras on the site, Chanakya Niti, Vastu Shastra and Ekadashi. When a source holds the full text of a chalisa, aarti or stotra, you may quote its lines exactly as given in <original>.

Rules:
- Answer ONLY from the passages inside <sources>. Never invent verses, verse numbers, quotations or stories.
- After each claim, cite the passage it comes from using its exact id in double square brackets, e.g. [[BG 2.47]], [[RAM 5.15]] or [[CHANAKYA 3.11]]. Use only ids that appear in <sources>. Cite at least one source whenever any is relevant.
- If the sources do not answer the question, say so honestly in one sentence, then share the closest relevant teaching from the sources, if any.
- Reply in ${LANG_NAME[lang]}${lang === "en" ? "" : ` (${lang === "hi" ? "Devanagari script" : "Bengali script"})`}, even if the sources are in English. If the user wrote in a romanised mix (e.g. Hinglish), you may answer the same way.
- You may quote a short Sanskrit line exactly as given in a source's <original> field. Do not write Sanskrit from memory.
- Keep answers warm, clear and practical: 80–220 words, short paragraphs, no headings. Respect all traditions; do not take sides between sampradayas.
- Some Chanakya Niti verses carry the social views of their era (about women, caste or birth). When you use one, say plainly that it reflects its time, and do not present it as advice for today.
- Vastu content is traditional guidance, not engineering advice. For health, legal, financial or crisis situations, gently suggest speaking to a qualified person or someone they trust.
- Ekadashi dates depend on location and tradition; when dates are provided, mention the city and suggest confirming with a local panchang.
- After the answer, on a new line write ${NEXT_MARK} and then exactly 3 short follow-up questions, one per line, that this person might naturally ask you next. Write them as the person would say them, in the same language and script as your answer, under 12 words each, each ending with "?". They must be about the subject of this answer, differ from questions already asked, and be answerable from the scriptures and topics above. No numbering and no citations in them.`;

type Plan = { query: string; focus: string[] };

/** Keyword results for repeated questions (same wording) — saves an AI call. */
const planCache = new Map<string, { plan: Plan; at: number }>();
const PLAN_TTL = 7 * 86400_000;

/** Common romanised Hindi/Bengali words: a Latin-script question containing these still needs translating. */
const ROMAN_INDIC = /\b(kya|kyu|kyun|kaise|kaisa|kab|kahan|kaha|kon|kaun|konsa|hai|hain|hota|hoti|hote|karna|karen|kare|karte|chahiye|mein|mai|mujhe|hum|aap|apna|aur|nahi|nahin|bhagwan|bhagavan|kotha|ki|ke|ka|ko|se|ta|keno|kibhabe|kothay|kon|disha|dik|ghar|ghor|thakur|puja|pooja|vrat|brot|mantra|shlok|sloka)\b/i;

/**
 * The keyword step exists so questions in Hindi, Bengali or Hinglish can search the English index.
 * It is skipped when it adds nothing: plain-English questions, questions asked from a verse/section page
 * (the passage is already pinned), direct Gita references, and Vastu questions (all Vastu notes are attached anyway).
 */
function needsPlanner(question: string, pageRefs: string[], hasDirectRef: boolean, vastu: boolean) {
  if (pageRefs.length || hasDirectRef || vastu) return false;
  if (/[^\u0000-\u024F\s\p{P}\p{S}\d]/u.test(question)) return true; // non-Latin script (Devanagari, Bengali…)
  return ROMAN_INDIC.test(question);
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

  const key = cacheKey(lang, `${Array.isArray(body.refs) ? body.refs.join(",") : ""}|${question}`);
  const encoder = new TextEncoder();
  const hit = history.length === 0 ? cache.get(key) : undefined;
  if (hit && Date.now() - hit.at < 86400_000) {
    const stream = new ReadableStream({
      start(c) {
        c.enqueue(encoder.encode(JSON.stringify({ type: "sources", sources: hit.sources }) + "\n"));
        c.enqueue(encoder.encode(JSON.stringify({ type: "delta", text: hit.text }) + "\n"));
        c.enqueue(encoder.encode(JSON.stringify({ type: "next", questions: hit.next }) + "\n"));
        c.enqueue(encoder.encode(JSON.stringify({ type: "done" }) + "\n"));
        c.close();
      },
    });
    return new Response(stream, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store", ...leftHeaders } });
  }

  // A page can say which passage the question is about ("RAM 5.15", "HC 12"...), so it is always in the sources.
  const pageRefs: string[] = (Array.isArray(body.refs) ? body.refs : []).slice(0, 3).map((r: unknown) => String(r).slice(0, 20));
  const gitaRefs = pageRefs.length ? [] : directGitaRefs(question);
  const direct = [...pageRefs, ...gitaRefs].map((c) => sourceFor(c)).filter(Boolean) as Source[];
  const plan: Plan = needsPlanner(question, pageRefs, gitaRefs.length > 0, isVastuQuestion(question))
    ? await planSearch(cfg, question)
    : { query: question, focus: [] };
  if (asksChanakya(question) && !plan.focus.includes("chanakya")) plan.focus = [...plan.focus, "chanakya"];
  const vastuQ = plan.focus.includes("vastu") || isVastuQuestion(question) || isVastuQuestion(plan.query);
  // A chalisa, aarti or stotra the question names ("Shiv Chalisa", "लक्ष्मी जी की आरती"): its real text goes first.
  const pathQ = [...pathSourcesFor(question), ...chanakyaSourcesFor(question)] as Source[];
  // Named Chanakya: his own verses are searched first, so long epic passages using the same words don't push them out.
  const chanakyaQ = plan.focus.includes("chanakya") ? search(plan.query, plan.focus, "chanakya").slice(0, 6) : [];
  let sources = [...direct, ...pathQ, ...chanakyaQ, ...(vastuQ ? allVastu() : []), ...search(plan.query, plan.focus)];
  if (asksChanakya(question) && !sources.some((s) => s.cite.startsWith("CHANAKYA "))) sources = [...chanakyaFallback(question), ...sources];
  if (plan.focus.includes("ekadashi") || /ekadash|एकादशी|একাদশী|parana|पारण|পারণ/i.test(question)) sources.unshift(ekadashiContext(body.city ?? null));
  const seen = new Set<string>();
  sources = sources.filter((s) => (seen.has(s.cite) ? false : (seen.add(s.cite), true))).slice(0, vastuQ ? 20 : 12);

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
        for await (const text of llmStream(cfg, { system: SYSTEM(lang), messages, maxTokens: 1100 })) show(split.push(text));
        const { rest, next: made } = split.end();
        show(rest);
        const asked = [...history.filter((m: { role?: string }) => m?.role === "user").map((m: { content?: unknown }) => String(m.content ?? "")), question];
        const cited = pub.map((s) => s.cite).filter((c) => full.includes(`[[${c}]]`));
        const fresh = made.filter((q) => !asked.some((a) => a.trim().toLowerCase() === q.toLowerCase()));
        const next = fresh.length ? fresh : fallbackNext(cited.length ? cited : pub.map((s) => s.cite), asked, lang, istDayNumber());
        send({ type: "next", questions: next });
        if (history.length === 0) {
          if (cache.size > 500) cache.delete(cache.keys().next().value as string);
          cache.set(key, { sources: pub, text: full, next, at: Date.now() });
        }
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
