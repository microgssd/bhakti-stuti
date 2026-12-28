"use client";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { num } from "@/lib/i18n";
import { fillQ, qt } from "@/lib/i18n-quiz";
import HinduIcon from "@/components/icons/HinduIcon";

type Result = { correct: boolean; answer: number; chosen: number; explain: string; streak: number };

/** Fact of the day: one question, answered right here; the server says which option was right. */
export default function DailyQuestion({ lang, q, opts, already, streak, compact = false }: {
  lang: Lang; q: string; opts: string[]; already?: { correct: boolean } | null; streak?: number; compact?: boolean;
}) {
  const d = qt(lang);
  const [res, setRes] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const answer = async (choice: number) => {
    if (res || busy) return;
    setBusy(true); setErr("");
    const r = await fetch("/api/quiz/daily", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ choice, lang }) }).catch(() => null);
    setBusy(false);
    if (!r?.ok) { setErr(d.failed); return; }
    setRes(await r.json());
  };
  const s = res?.streak ?? streak ?? 0;
  return (
    <div className={`daily-q${compact ? " compact" : ""}`}>
      <div className="dq-head">
        <span className="label">★ {d.daily}</span>
        {s > 0 && <span className="dq-streak"><HinduIcon name="flame" size={18} /> {fillQ(d.dailyStreak, { n: num(s, lang) })}</span>}
      </div>
      <p className="dq-q">{q}</p>
      <div className="dq-opts" role="group" aria-label={q}>
        {opts.map((o, i) => {
          const cls = res ? (i === res.answer ? "right" : i === res.chosen ? "wrong" : "") : "";
          return <button key={i} type="button" className={`dq-opt ${cls}`} onClick={() => answer(i)} disabled={busy || Boolean(res)} aria-pressed={res?.chosen === i}>{o}</button>;
        })}
      </div>
      {res && (
        <div className="dq-res" role="status">
          <b className={res.correct ? "ok" : "no"}>{res.correct ? d.dailyRight : d.dailyWrong}</b> {res.explain}
          <span className="muted"> {d.dailyCome}</span>
        </div>
      )}
      {!res && already && <p className="muted" style={{ margin: "8px 0 0" }}>{already.correct ? d.dailyRight : d.dailyWrong} {d.dailyCome}</p>}
      {err && <p role="alert" className="err">{err}</p>}
    </div>
  );
}
