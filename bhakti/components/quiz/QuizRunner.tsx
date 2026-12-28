"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { num } from "@/lib/i18n";
import { fillQ, qt } from "@/lib/i18n-quiz";
import { rankOf, RETRY_MINUTES, TESTS_PER_RANK } from "@/lib/quiz-ranks";
import RankBadge from "@/components/RankBadge";

type Q = { q: string; opts: string[] };
type Res = {
  score: number; total: number; passed: boolean; best: number;
  results: { correct: number; chosen: number; ok: boolean; explain: string }[];
  rankCompleted: number | null; ranksDone: number;
};

const MSG: Record<string, keyof ReturnType<typeof qt>> = {
  members_only: "membersOnly", not_open: "notOpen", no_questions: "noQuestions", sign_in: "signIn",
};

/** Runs one test: fetch (shuffled, no answers) → answer one question at a time → submit → server-scored results. */
export default function QuizRunner({ lang, rank, test }: { lang: Lang; rank: number; test: number }) {
  const d = qt(lang);
  const [qs, setQs] = useState<Q[] | null>(null);
  const [token, setToken] = useState("");
  const [ans, setAns] = useState<number[]>([]);
  const [i, setI] = useState(0);
  const [err, setErr] = useState("");
  const [hint, setHint] = useState("");
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Res | null>(null);

  useEffect(() => {
    let live = true;
    setQs(null); setRes(null); setErr(""); setI(0);
    fetch("/api/quiz/start", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ rank, test, lang }) })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (!live) return;
        if (!r.ok) {
          if (j.error === "wait") setErr(fillQ(d.waitMin, { m: num(j.minutes ?? RETRY_MINUTES, lang) }));
          else setErr(d[MSG[j.error] ?? "failed"] as string);
          return;
        }
        setQs(j.questions); setToken(j.token); setAns(Array(j.questions.length).fill(-1));
      })
      .catch(() => live && setErr(d.failed));
    return () => { live = false; };
  }, [rank, test, lang, d]);

  const submit = async () => {
    if (ans.some((a) => a < 0)) { setHint(d.answerAll); return; }
    setBusy(true); setHint("");
    const r = await fetch("/api/quiz/submit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token, answers: ans, lang }) }).catch(() => null);
    setBusy(false);
    if (!r?.ok) { setHint(d.failed); return; }
    setRes(await r.json());
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const R = rankOf(rank);
  const nextHref = test < TESTS_PER_RANK ? `/${lang}/pariksha/${rank}/${test + 1}` : rank < 9 ? `/${lang}/pariksha/${rank + 1}/1` : null;

  if (err) return (
    <div className="quiz-box">
      <p role="alert">{err}</p>
      <Link className="btn" href={`/${lang}/pariksha`}>← {d.back}</Link>
    </div>
  );
  if (!qs) return <div className="quiz-box"><p className="muted">{d.loading}</p></div>;

  if (res) return (
    <div className="quiz-box quiz-result">
      {res.rankCompleted && (
        <div className="rank-up" role="status">
          <RankBadge rank={res.rankCompleted} size={140} title={rankOf(res.rankCompleted).name[lang]} />
          <div>
            <span className="label">★ {fillQ(d.rankUp, { name: rankOf(res.rankCompleted).name[lang] })}</span>
            <p>{d.rankUpLine}</p>
          </div>
        </div>
      )}
      <h2 className="quiz-score">{fillQ(d.score, { s: num(res.score, lang), t: num(res.total, lang) })}</h2>
      <p className={res.passed ? "ok" : "no"}>{res.passed ? d.passedMsg : fillQ(d.failedMsg, { m: num(RETRY_MINUTES, lang) })}</p>
      <div className="quiz-actions">
        {res.passed && nextHref && <Link className="btn solid" href={nextHref}>{d.nextTest}</Link>}
        <Link className="btn" href={`/${lang}/pariksha`}>← {d.back}</Link>
      </div>
      <ol className="quiz-review">
        {qs.map((q, k) => {
          const r = res.results[k];
          return (
            <li key={k} className={r.ok ? "ok" : "no"}>
              <b>{q.q}</b>
              {!r.ok && r.chosen >= 0 && <span className="qr-line no">✗ {d.yourAnswer}: {q.opts[r.chosen]}</span>}
              <span className="qr-line ok">✓ {d.correctWas}: {q.opts[r.correct]}</span>
              {r.explain && <span className="qr-ex">{r.explain}</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );

  const q = qs[i];
  const choose = (k: number) => { setAns((a) => a.map((x, j) => (j === i ? k : x))); setHint(""); };
  const last = i === qs.length - 1;
  return (
    <div className="quiz-box">
      <div className="quiz-top">
        <RankBadge rank={rank} size={44} title={R.name[lang]} />
        <span className="label">{R.name[lang]} · {fillQ(d.testOf, { t: num(test, lang) })}</span>
        <span className="quiz-count mono">{fillQ(d.question, { n: num(i + 1, lang), t: num(qs.length, lang) })}</span>
      </div>
      <div className="quiz-bar" aria-hidden="true"><i style={{ width: `${((i + 1) / qs.length) * 100}%` }} /></div>
      <fieldset className="quiz-q">
        <legend>{q.q}</legend>
        {q.opts.map((o, k) => (
          <label key={k} className={`quiz-opt${ans[i] === k ? " on" : ""}`}>
            <input type="radio" name={`q${i}`} checked={ans[i] === k} onChange={() => choose(k)} />
            <span>{o}</span>
          </label>
        ))}
      </fieldset>
      {hint && <p role="alert" className="err">{hint}</p>}
      <div className="quiz-nav">
        <button type="button" className="btn" onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0}>← {d.prev}</button>
        {!last && <button type="button" className="btn solid" onClick={() => (ans[i] < 0 ? setHint(d.pickOne) : (setHint(""), setI((n) => n + 1)))}>{d.next} →</button>}
        {last && <button type="button" className="btn solid" onClick={submit} disabled={busy}>{busy ? d.checking : d.submit}</button>}
      </div>
      <div className="quiz-dots" aria-hidden="true">{ans.map((a, k) => <button type="button" key={k} tabIndex={-1} className={`${a >= 0 ? "done" : ""}${k === i ? " cur" : ""}`} onClick={() => setI(k)} />)}</div>
    </div>
  );
}
