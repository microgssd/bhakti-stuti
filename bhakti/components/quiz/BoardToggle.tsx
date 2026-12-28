"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** Hide / show yourself on the leaderboard. */
export default function BoardToggle({ hidden, labels }: { hidden: boolean; labels: { hide: string; show: string; note: string; failed: string } }) {
  const [h, setH] = useState(hidden);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const router = useRouter();
  const flip = async () => {
    setBusy(true); setErr("");
    const r = await fetch("/api/quiz/board", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ hidden: !h }) }).catch(() => null);
    setBusy(false);
    if (r?.ok) { setH(!h); router.refresh(); } else setErr(labels.failed);
  };
  return (
    <div className="board-toggle">
      <button type="button" className="btn small" onClick={flip} disabled={busy}>{h ? labels.show : labels.hide}</button>
      {h && <span className="muted">{labels.note}</span>}
      {err && <span role="alert" className="err">{err}</span>}
    </div>
  );
}
