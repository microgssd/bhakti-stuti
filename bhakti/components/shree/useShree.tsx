"use client";
import Link from "next/link";
import { Fragment, useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { acc } from "@/lib/i18n-account";
import { signInWithGoogle } from "@/lib/signin";
import { fill, pt } from "@/lib/i18n-practice";

export type Src = { cite: string; label: string; href: string; original?: string };
export type Turn = { q: string; a: string; sources: Src[]; next?: string[]; status: "loading" | "streaming" | "done" | "error"; error?: string; limit?: { signedIn: boolean; n: number; member?: boolean } };

export { MARK } from "@/lib/shree-mark";
import { MARK } from "@/lib/shree-mark";
import { joinWords } from "@/lib/app-only";
/** Talks to /api/shree and keeps the conversation. `refs` pins the passage a page is about. */
export function useShree(lang: Lang, refs: string[] = []) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [left, setLeft] = useState<{ n: number; t: number } | null>(null);
  const busy = turns.some((x) => x.status === "loading" || x.status === "streaming");
  const d = t(lang).ask;

  async function ask(question: string, feeling?: string) {
    question = question.trim();
    if (!question || busy) return;
    const history = turns.filter((x) => x.status === "done").slice(-2).flatMap((x) => [{ role: "user", content: x.q }, { role: "assistant", content: x.a }]);
    setTurns((ts) => [...ts, { q: question, a: "", sources: [], status: "loading" }]);
    const update = (fn: (t: Turn) => Turn) => setTurns((ts) => ts.map((x, i) => (i === ts.length - 1 ? fn(x) : x)));
    let city: string | null = null;
    try { city = localStorage.getItem("bhakti-city"); } catch {}
    try {
      const res = await fetch("/api/shree", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question, lang, history, city, refs, feeling }) });
      if (!res.ok || !res.body) {
        const j = await res.json().catch(() => ({}));
        if (j.error === "daily_limit") return update((x) => ({ ...x, status: "error", limit: { signedIn: Boolean(j.signedIn), n: Number(j.limit), member: Boolean(j.member) } }));
        return update((x) => ({ ...x, status: "error", error: j.error === "rate_limited" ? t(lang).misc.rateLimited : undefined }));
      }
      const l = res.headers.get("x-shree-left"), lt = res.headers.get("x-shree-limit");
      if (l !== null && lt !== null) setLeft({ n: Number(l), t: Number(lt) });
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl); buf = buf.slice(nl + 1);
          if (!line.trim()) continue;
          const ev = JSON.parse(line);
          if (ev.type === "sources") update((x) => ({ ...x, sources: ev.sources, status: "streaming" }));
          else if (ev.type === "delta") update((x) => ({ ...x, a: x.a + ev.text }));
          else if (ev.type === "next") update((x) => ({ ...x, next: Array.isArray(ev.questions) ? ev.questions.filter((q: unknown) => typeof q === "string").slice(0, 3) : [] }));
          else if (ev.type === "done") update((x) => ({ ...x, status: "done" }));
          else if (ev.type === "error") {
            // Only show the technical reason to the site owner testing locally.
            const local = ["localhost", "127.0.0.1"].includes(window.location.hostname);
            const hint: Record<string, string> = { auth: "API key rejected — run `npm run check:ai`", credits: "no API credits", model: "model name not available — set SHREE_AI_MODEL", busy: "provider rate limit", unreachable: "AI server unreachable — check SHREE_AI_BASE_URL", other: "see the terminal" };
            update((x) => ({ ...x, status: "error", error: local && ev.reason ? `${d.error} (${hint[ev.reason] ?? ev.reason})` : undefined }));
          }
        }
      }
      update((x) => (x.status === "streaming" ? { ...x, status: "done" } : x));
    } catch {
      update((x) => ({ ...x, status: "error" }));
    }
  }

  return { turns, busy, ask, left, load: (ts: Turn[]) => setTurns(ts), reset: () => setTurns([]) };
}

const READ: Record<Lang, string> = { en: "Read the story", hi: "कथा पढ़ें", bn: "গল্পটি পড়ুন" };
const STORY: Record<Lang, string> = { en: "Story", hi: "कथा", bn: "গল্প" };

function Answer({ text, sources, lang }: { text: string; sources: Src[]; lang: Lang }) {
  const byCite = new Map(sources.map((s) => [s.cite, s]));
  const parts: React.ReactNode[] = [];
  // The helpline number in a caring reply can be tapped to call.
  const put = (s: string, k: string) => s.split(/\b(14416)\b/).forEach((x, i) => parts.push(x === "14416" ? <a key={k + i} href="tel:14416" className="cite">14416</a> : x));
  let last = 0, m: RegExpExecArray | null;
  const re = new RegExp(MARK.source, "g");
  while ((m = re.exec(text))) {
    put(text.slice(last, m.index), `t${last}`);
    const s = byCite.get(m[1]);
    if (s) parts.push(<Link key={m.index} className="cite" href={`/${lang}${s.href}`} title={s.label}>{s.cite.startsWith("STORY ") ? READ[lang] : s.cite}</Link>);
    last = m.index + m[0].length;
  }
  // hide a half-typed marker at the end of a streaming chunk
  put(text.slice(last).replace(/\[\[[^\]]*$/, ""), "e");
  return <div className="msg-ai">{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</div>;
}

/** Renders the questions, streamed answers and cited sources. */
export function Turns({ turns, lang, hideFirstQuestion = false, onAsk }: { turns: Turn[]; lang: Lang; hideFirstQuestion?: boolean; onAsk?: (q: string) => void }) {
  const d = t(lang).ask;
  return (
    <>
      {turns.map((x, i) => {
        const cited = new Set([...x.a.matchAll(new RegExp(MARK.source, "g"))].map((m) => m[1]));
        const shown = x.sources.filter((s) => cited.has(s.cite));
        return (
          <section key={i} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {!(hideFirstQuestion && i === 0) && <div className="msg-user">{x.q}</div>}
            {x.status === "loading" && <p className="mono muted">{d.thinking}</p>}
            {x.a && <Answer text={x.a} sources={x.sources} lang={lang} />}
            {x.status === "error" && !x.limit && <p className="notice">{x.error || d.error}</p>}
            {x.limit?.member && <p className="notice">{fill(pt(lang).memberLimit, { t: x.limit.n })} {pt(lang).dailyLimitShort}</p>}
            {x.limit && !x.limit.member && (
              <div className="notice limit-note">
                <p style={{ margin: "0 0 10px" }}>{acc(lang).dailyLimit.replace("{n}", String(x.limit.n))}</p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Link className="btn solid" href={`/${lang}/membership`}>{joinWords(lang, acc(lang).dailyLimitCta)} →</Link>
                  {!x.limit.signedIn && <button type="button" className="btn" onClick={() => signInWithGoogle()}>{acc(lang).signInMore}</button>}
                </div>
              </div>
            )}
            {x.status === "done" && shown.length > 0 && (
              <div>
                <p className="label" style={{ margin: "0 0 8px" }}>{d.sources}</p>
                <div className="sources">
                  {shown.map((s) => (
                    <Link key={s.cite} href={`/${lang}${s.href}`} className="source">
                      <span className="mono" style={{ color: "#c4211a" }}>{s.cite.startsWith("STORY ") ? STORY[lang] : s.cite}</span>
                      <b>{s.label}</b>
                      {s.original && <span className="sanskrit" lang="sa">{s.original}</span>}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {onAsk && i === turns.length - 1 && x.status === "done" && (x.next?.length ?? 0) > 0 && (
              <div className="ask-next">
                <p className="label">{{ en: "Ask next", hi: "आगे पूछें", bn: "এরপর জিজ্ঞাসা করুন" }[lang]}</p>
                {x.next!.map((q) => <button key={q} type="button" onClick={() => onAsk(q)}>{q}<span aria-hidden="true">↗</span></button>)}
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}
