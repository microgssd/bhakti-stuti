"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { st } from "@/lib/i18n-sankalp";
import { pt } from "@/lib/i18n-practice";
import { post } from "@/lib/practice-client";

export default function StartSankalp({ lang, vrat, counts, cities, city, tradition, showTradition }: {
  lang: Lang; vrat: string; counts: number[]; cities: { id: string; name: string }[]; city: string; tradition: string; showTradition: boolean;
}) {
  const s = st(lang), p = pt(lang);
  const router = useRouter();
  const [f, setF] = useState({ count: counts[0], city, tradition, wish: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const go = async () => {
    setBusy(true); setMsg("");
    const r = await post<{ id: string }>("/api/practice/sankalp", { action: "start", vrat, ...f });
    if (r.ok) return router.push(`/${lang}/sankalp/${r.id}`);
    setBusy(false);
    setMsg(r.error === "already_active" ? s.alreadyActive : r.error === "too_many_active" ? s.tooMany : r.error === "no_dates" ? s.noDates : r.error === "slow_down" ? p.slowDown : p.failed);
  };
  return (
    <div className="start-sankalp">
      <div className="form-grid">
        {counts.length > 1 && (
          <label>{s.count}
            <select value={f.count} onChange={(e) => setF({ ...f, count: Number(e.target.value) })}>{counts.map((n) => <option key={n} value={n}>{n}</option>)}</select>
          </label>
        )}
        <label>{s.city}<select value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        {showTradition && (
          <label>{s.tradition}<select value={f.tradition} onChange={(e) => setF({ ...f, tradition: e.target.value })}><option value="smarta">{p.smarta}</option><option value="vaishnava">{p.vaishnava}</option></select></label>
        )}
        <label className="wide">{s.wish}<input value={f.wish} maxLength={200} placeholder={s.wishPh} onChange={(e) => setF({ ...f, wish: e.target.value })} /></label>
      </div>
      <button type="button" className="btn solid big" disabled={busy} onClick={go}>{busy ? s.starting : `🙏 ${s.take}`}</button>
      {msg && <p className="form-msg">{msg}</p>}
    </div>
  );
}
