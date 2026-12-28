"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import HinduIcon from "@/components/icons/HinduIcon";
import { occLabel, useCity, type Occ } from "./useCity";

type Labels = { nextInCity: string; today: string; none: string; note: string; city: string };

/** The next four dates of one vrat in the reader's city, with a city picker. */
export default function VratDates({ lang, vrat, day, cities, labels }: {
  lang: Lang; vrat: string; day: string; cities: { id: string; name: string }[]; labels: Labels;
}) {
  const [city, setCity] = useCity();
  const [res, setRes] = useState<{ today: string; dates: Occ[] } | null>(null);
  useEffect(() => {
    let live = true;
    setRes(null);
    fetch(`/api/vrat-dates?city=${city}&vrat=${encodeURIComponent(vrat)}`).then((r) => r.json()).then((j) => live && setRes(j)).catch(() => {});
    return () => { live = false; };
  }, [city, vrat]);
  return (
    <section className="vd-card" aria-busy={!res}>
      <div className="vd-head">
        <HinduIcon name="book" size={20} />
        <span className="label">{labels.nextInCity}</span>
        <select aria-label={labels.city} value={city} onChange={(e) => setCity(e.target.value)}>
          {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <p className="muted vd-day">{day}</p>
      {!res ? (
        <>{[0, 1, 2].map((i) => <div key={i} className="sk-line" style={{ width: `${60 - i * 10}%` }} />)}</>
      ) : res.dates.length === 0 ? (
        <p className="muted">{labels.none}</p>
      ) : (
        <ol className="vd-list">
          {res.dates.map((o, i) => {
            const today = (o.a ?? o.d) <= res.today && (o.b ?? o.d) >= res.today;
            return <li key={o.d} className={i === 0 ? "first" : ""}><span>{occLabel(o, lang)}</span>{today && <em>{labels.today}</em>}</li>;
          })}
        </ol>
      )}
      <p className="vd-note">{labels.note}</p>
    </section>
  );
}
