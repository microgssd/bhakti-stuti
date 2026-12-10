"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { st } from "@/lib/i18n-sankalp";
import { pt } from "@/lib/i18n-practice";
import { post } from "@/lib/practice-client";

export type Cell = { date: string; label: string; sub?: string; state: "done" | "skipped" | "missed" | "today" | "open" | "future" };

/** The week-by-week grid. Tap = done; the small button underneath = skip; done/skipped days can be undone while open. */
export default function Tracker({ lang, id, cells, skipOk, status, certId, canUndo }: {
  lang: Lang; id: string; cells: Cell[]; skipOk: boolean; status: string; certId: string | null; canUndo: string[];
}) {
  const s = st(lang), p = pt(lang);
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [name, setName] = useState("");
  const mark = async (date: string, state: "d" | "s" | null) => {
    setBusy(date); setMsg("");
    const r = await post("/api/practice/sankalp", { action: "mark", id, date, state });
    setBusy(null);
    if (!r.ok) return setMsg(r.error === "slow_down" ? p.slowDown : p.failed);
    router.refresh();
  };
  const cert = async () => {
    const r = await post<{ cid: string }>("/api/practice/sankalp", { action: "cert", id, name });
    if (r.ok) router.push(`/${lang}/certificate/${r.cid}`); else setMsg(p.failed);
  };
  const stop = async () => {
    if (!window.confirm(s.stopConfirm)) return;
    const r = await post("/api/practice/sankalp", { action: "stop", id });
    if (r.ok) router.push(`/${lang}/practice#sankalps`);
  };
  const active = status === "active";
  let count = 0; // only days that count towards the sankalp are numbered
  return (
    <div>
      <ol className="sk-grid">
        {cells.map((c) => {
          const n = c.state === "skipped" || c.state === "missed" ? 0 : ++count;
          const can = active && (c.state === "today" || c.state === "open");
          const undo = active && canUndo.includes(c.date) && (c.state === "done" || c.state === "skipped");
          return (
            <li key={c.date} className={`sk-cell ${c.state}`}>
              <button type="button" disabled={!(can || undo) || busy === c.date} aria-pressed={c.state === "done"}
                onClick={() => mark(c.date, c.state === "done" || c.state === "skipped" ? null : "d")}>
                <span className="n">{c.state === "done" ? "✓" : c.state === "skipped" ? "–" : c.state === "missed" ? "×" : n}</span>
                <span className="d">{c.label}</span>
                {c.sub && <span className="s">{c.sub}</span>}
                <span className="st">{c.state === "done" ? s.done : c.state === "skipped" ? s.skipped : c.state === "missed" ? s.missed : c.state === "today" ? s.today : c.state === "future" ? "" : ""}{undo ? ` · ${s.undo}` : ""}</span>
              </button>
              {can && skipOk && <button type="button" className="sk-skip" disabled={busy === c.date} onClick={() => mark(c.date, "s")}>{s.skip}</button>}
            </li>
          );
        })}
      </ol>
      {msg && <p className="form-msg">{msg}</p>}
      {status === "completed" && !certId && (
        <div className="cert-form" style={{ marginTop: 20 }}>
          <label>{s.certName}<input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></label>
          <button type="button" className="btn solid big" disabled={name.trim().length < 2} onClick={cert}>{s.getCert}</button>
        </div>
      )}
      {certId && <p style={{ marginTop: 20 }}><Link className="btn solid big" href={`/${lang}/certificate/${certId}`}>{s.viewCert} →</Link></p>}
      {active && <p style={{ marginTop: 28 }}><button type="button" className="linkish mono" onClick={stop}>{s.stop}</button></p>}
    </div>
  );
}
