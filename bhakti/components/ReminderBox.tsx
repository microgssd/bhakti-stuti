"use client";
import { useEffect, useState } from "react";
import { t, type Lang } from "@/lib/i18n";
import { TX } from "@/lib/utsav-text";

export default function ReminderBox({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const d = t(lang);
  const [types, setTypes] = useState({ ekadashi: true, purnima: true, amavasya: true, puja: true });
  const [city, setCity] = useState("kolkata");
  const [trad, setTrad] = useState("smarta");
  useEffect(() => {
    try { setCity(localStorage.getItem("bhakti-city") || "kolkata"); setTrad(localStorage.getItem("bhakti-trad") || "smarta"); } catch {}
  }, []);
  const chosen = Object.entries(types).filter(([, v]) => v).map(([k]) => k).join(",");
  const href = `/api/reminders?${new URLSearchParams({ city, tradition: trad, lang, types: chosen })}`;
  const toggle = (k: keyof typeof types) => setTypes((s) => ({ ...s, [k]: !s[k] }));
  return (
    <div className="remind">
      {!compact && <h2 style={{ margin: 0, fontSize: 24, fontWeight: 900 }}>{d.moon.remindTitle}</h2>}
      <p style={{ margin: 0 }}>{d.moon.remindSub}</p>
      <fieldset>
        <legend className="mono" style={{ position: "absolute", left: -9999 }}>{d.moon.remindTitle}</legend>
        <label><input type="checkbox" checked={types.ekadashi} onChange={() => toggle("ekadashi")} />{d.calendar.ekadashi}</label>
        <label><input type="checkbox" checked={types.purnima} onChange={() => toggle("purnima")} />{d.calendar.purnima}</label>
        <label><input type="checkbox" checked={types.amavasya} onChange={() => toggle("amavasya")} />{d.calendar.amavasya}</label>
        <label><input type="checkbox" checked={types.puja} onChange={() => toggle("puja")} />{TX[lang].tabP}</label>
      </fieldset>
      <a className={`btn solid ${chosen ? "" : "disabled"}`} href={chosen ? href : undefined} aria-disabled={!chosen} style={{ alignSelf: "flex-start" }} download>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" /><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5" /></svg>
        {d.moon.download}
      </a>
      <p className="mono muted" style={{ margin: 0 }}>{d.moon.remindNote}</p>
    </div>
  );
}
