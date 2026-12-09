"use client";
import { useEffect, useRef, useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { Turns, useShree } from "./shree/useShree";

export default function ShreeChat({ lang, initialQ }: { lang: Lang; initialQ?: string }) {
  const d = t(lang).ask;
  const { turns, busy, ask } = useShree(lang);
  const [q, setQ] = useState("");
  const started = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialQ && !started.current) { started.current = true; ask(initialQ); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQ]);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [turns.length]);

  return (
    <>
      <div className="chat">
        {turns.length === 0 && (
          <div className="examples">{d.examples.map((e) => <button key={e} type="button" onClick={() => ask(e)}>{e}</button>)}</div>
        )}
        <Turns turns={turns} lang={lang} />
        <div ref={bottom} />
      </div>
      <div className="chat-form">
        <form onSubmit={(e) => { e.preventDefault(); ask(q); setQ(""); }}>
          <label htmlFor="shree-q" style={{ position: "absolute", left: -9999 }}>{d.placeholder}</label>
          <input id="shree-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.placeholder} autoComplete="off" maxLength={600} />
          <button className="btn solid" type="submit" disabled={busy}>{d.send}</button>
        </form>
        <p className="mono muted" style={{ margin: "8px 0 0" }}>{d.disclaimer}</p>
      </div>
    </>
  );
}
