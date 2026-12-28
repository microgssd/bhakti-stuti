"use client";
import { useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { Turns, useShree } from "./shree/useShree";

/** Home-page question box: the answer appears right here, no page change. */
export default function AskBand({ lang }: { lang: Lang }) {
  const d = t(lang);
  const { turns, busy, ask, reset } = useShree(lang);
  const [q, setQ] = useState("");
  return (
    <section className="ask-band">
      <div className="wrap">
        <label htmlFor="home-ask">{d.home.ask} <span>{d.nav.ask.toUpperCase()}</span></label>
        <form className="ask-form" onSubmit={(e) => { e.preventDefault(); if (q.trim() && !busy) { ask(q); setQ(""); } }}>
          <span className="prompt" aria-hidden="true">&gt;</span>
          <input id="home-ask" value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.home.askPlaceholder} autoComplete="off" maxLength={600} />
          <button type="submit" disabled={busy}>{d.home.enter}</button>
        </form>
        {turns.length > 0 ? (
          <div className="inline-shree-panel" aria-live="polite">
            <div className="inline-shree-head">
              <span className="label">{d.nav.ask}</span>
              <button type="button" className="mono inline-shree-close" onClick={reset} aria-label={d.nav.close}>✕</button>
            </div>
            <div className="chat inline"><Turns turns={turns} lang={lang} onAsk={ask} /></div>
            <p className="mono muted" style={{ margin: 0, fontSize: 12 }}>{d.ask.disclaimer}</p>
          </div>
        ) : (
          <span className="mono" style={{ color: "#b5b5b5" }}>{d.home.citesNote}</span>
        )}
      </div>
    </section>
  );
}
