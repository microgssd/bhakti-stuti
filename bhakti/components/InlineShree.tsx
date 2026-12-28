"use client";
import { useEffect, useRef, useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { Turns, useShree } from "./shree/useShree";

/**
 * "Ask Shree AI about this" — opens a panel right on the page, explains the passage,
 * and lets the reader ask follow-ups without leaving.
 */
export default function InlineShree({
  lang, question, label, refs = [], dark = false, small = false,
}: { lang: Lang; question: string; label: string; refs?: string[]; dark?: boolean; small?: boolean }) {
  const d = t(lang).ask;
  const { turns, busy, ask, reset } = useShree(lang, refs);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const panel = useRef<HTMLDivElement>(null);

  function start() {
    setOpen(true);
    if (turns.length === 0) ask(question);
  }
  useEffect(() => {
    if (open) panel.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [open]);

  return (
    <div className={`inline-shree${dark ? " dark" : ""}`}>
      {!open && (
        <button type="button" className={small ? "inline-shree-link" : "btn"} style={dark ? { borderColor: "#f2f0ea", color: "#f2f0ea" } : undefined} onClick={start}>
          {label} ↓
        </button>
      )}
      {open && (
        <div className="inline-shree-panel" ref={panel}>
          <div className="inline-shree-head">
            <span className="label">{t(lang).nav.ask}</span>
            <button type="button" className="mono inline-shree-close" onClick={() => { setOpen(false); reset(); }} aria-label={t(lang).nav.close}>✕</button>
          </div>
          <div className="chat inline">
            <Turns turns={turns} lang={lang} hideFirstQuestion onAsk={ask} />
          </div>
          <form className="inline-shree-form" onSubmit={(e) => { e.preventDefault(); ask(q); setQ(""); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={d.placeholder} autoComplete="off" maxLength={600} aria-label={d.placeholder} />
            <button className="btn solid" type="submit" disabled={busy}>{d.send}</button>
          </form>
          <p className="mono muted" style={{ margin: "8px 0 0", fontSize: 12 }}>{d.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
