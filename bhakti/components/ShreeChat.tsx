"use client";
import { useEffect, useRef, useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { fill, pt } from "@/lib/i18n-practice";
import { loadMe } from "@/components/AccountMenu";
import { post } from "@/lib/practice-client";
import { MARK, Turns, useShree, type Turn } from "./shree/useShree";

type Saved = { q: string; a: string; c?: { cite: string; label: string; href: string }[] };

export default function ShreeChat({ lang, examples, initialQ, threadId }: { lang: Lang; examples: string[]; initialQ?: string; threadId?: string }) {
  const d = t(lang).ask;
  const p = pt(lang);
  const { turns, busy, ask, left, load } = useShree(lang);
  const [q, setQ] = useState("");
  const [member, setMember] = useState(false);
  const started = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);
  const thread = useRef<string | undefined>(undefined);
  const savedCount = useRef(0);

  useEffect(() => { loadMe().then((me) => setMember(Boolean(me.member))); }, []);

  // Open a saved chat (members).
  useEffect(() => {
    if (!threadId || !/^[0-9a-f-]{36}$/.test(threadId)) return;
    fetch(`/api/shree/threads?id=${threadId}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (!j?.messages) return;
      thread.current = threadId;
      const ts: Turn[] = (j.messages as Saved[]).map((m) => ({ q: m.q, a: m.a, sources: (m.c ?? []).map((c) => ({ ...c, href: c.href.replace(/^\/(en|hi|bn)(?=\/)/, "") })), status: "done" }));
      savedCount.current = ts.length;
      load(ts);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threadId]);

  useEffect(() => {
    if (initialQ && !threadId && !started.current) { started.current = true; ask(initialQ); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQ]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [turns.length]);

  // Members: save the chat after each finished answer (one small request per answer).
  useEffect(() => {
    if (!member || busy) return;
    const done = turns.filter((x) => x.status === "done" && x.a);
    if (!done.length || done.length === savedCount.current) return;
    savedCount.current = done.length;
    const messages = done.slice(-20).map((x) => {
      const cited = new Set([...x.a.matchAll(new RegExp(MARK.source, "g"))].map((m) => m[1]));
      return { q: x.q, a: x.a.slice(0, 6000), c: x.sources.filter((s) => cited.has(s.cite)).map((s) => ({ cite: s.cite, label: s.label, href: s.href })) };
    });
    post<{ id: string }>("/api/shree/threads", { id: thread.current, messages }).then((r) => { if (r.ok) thread.current = r.id; });
  }, [turns, busy, member]);

  return (
    <>
      <div className="chat">
        {turns.length === 0 && (
          <div className="examples">{examples.map((e) => <button key={e} type="button" onClick={() => ask(e)}>{e}</button>)}</div>
        )}
        <Turns turns={turns} lang={lang} onAsk={ask} />
        <div ref={bottom} />
      </div>
      <div className="chat-form">
        <form onSubmit={(e) => { e.preventDefault(); ask(q); setQ(""); }}>
          <label htmlFor="shree-q" style={{ position: "absolute", left: -9999 }}>{d.placeholder}</label>
          <input id="shree-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.placeholder} autoComplete="off" maxLength={600} />
          <button className="btn solid" type="submit" disabled={busy}>{d.send}</button>
        </form>
        <p className="mono muted" style={{ margin: "8px 0 0" }}>
          {left && <><b>{fill(p.leftToday, { n: left.n, t: left.t })}</b> · </>}
          {d.disclaimer}
        </p>
      </div>
    </>
  );
}
