"use client";
import { useRef, useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import type { Feeling, FeelT } from "@/lib/feelings";
import { Turns, useShree } from "../shree/useShree";
import { FeelGrid, FeelPanel, Svg, today } from "../shree/FeelPanel";

/** Home page: pick a feeling and get lines from the Gita and Chanakya, a small task and a story. Only typed questions use Shree AI. */
export default function FeelToday({ lang, list, tx, pic }: { lang: Lang; list: Feeling[]; tx: FeelT; pic: { id: string; name: string } }) {
  const d = t(lang);
  const { turns, busy, ask, reset } = useShree(lang);
  const [q, setQ] = useState("");
  const [at, setAt] = useState<number | null>(null);
  const [day, setDay] = useState(0);
  const top = useRef<HTMLHeadingElement>(null);
  const f = at === null ? null : list[at];
  const answering = turns.length > 0;
  const focusTop = () => requestAnimationFrame(() => top.current?.focus({ preventScroll: true }));

  return (
    <section className="ft" data-f={answering ? undefined : f?.id} data-lang={lang} aria-label={tx.h}>
      <div className="ft-pic">
        <img src={`/img/darshan/${pic.id}-wide.webp`} alt={pic.name} width={1200} height={800} loading="lazy" decoding="async" />
      </div>
      <div className="ft-in"><div className="ft-w">
        {answering ? (
          <>
            <div className="ft-hd"><h2 ref={top} tabIndex={-1}>{d.nav.ask}</h2><button type="button" className="ft-lk" onClick={reset} disabled={busy}>{tx.back}</button></div>
            <div className="ft-ans" aria-live="polite">
              <div className="chat inline"><Turns turns={turns} lang={lang} onAsk={ask} /></div>
              <p className="ft-dis">{d.ask.disclaimer}</p>
            </div>
          </>
        ) : !f ? (
          <>
            <h2 ref={top} tabIndex={-1}>{tx.h}</h2>
            <p className="ft-sub">{tx.sub}</p>
            <FeelGrid list={list} onPick={(i) => { setDay(today()); setAt(i); focusTop(); }} />
            <form className="ft-ask" onSubmit={(e) => { e.preventDefault(); if (q.trim() && !busy) { ask(q); setQ(""); focusTop(); } }}>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tx.own} aria-label={tx.askL} autoComplete="off" maxLength={600} enterKeyHint="send" />
              <button type="submit" aria-label={tx.go} disabled={busy}><Svg d="M12 19V5M5 12l7-7 7 7" size={22} w={2.4} /></button>
            </form>
          </>
        ) : (
          <FeelPanel key={f.id} lang={lang} f={f} tx={tx} day={day} top={top} onChange={() => { setAt(null); focusTop(); }} onAsk={() => { ask(f.ask, f.id); focusTop(); }} />
        )}
      </div></div>
    </section>
  );
}
