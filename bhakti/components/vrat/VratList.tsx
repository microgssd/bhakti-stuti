"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import HinduIcon from "@/components/icons/HinduIcon";
import { fmtDay, useCity, type Occ } from "./useCity";

export type ListItem = { slug: string; region: string; glyph: string; name: string; deity: string; day: string; about: string };
type Labels = { all: string; next: string; city: string; today: string };

/** Region filter, grouped list and each vrat's next date in the reader's city. */
export default function VratList({ lang, items, regions, cities, labels }: {
  lang: Lang; items: ListItem[]; regions: { id: string; name: string }[]; cities: { id: string; name: string }[]; labels: Labels;
}) {
  const [region, setRegion] = useState("");
  const [city, setCity] = useCity();
  const [next, setNext] = useState<{ today: string; next: Record<string, Occ | null> } | null>(null);
  useEffect(() => {
    let live = true;
    setNext(null);
    fetch(`/api/vrat-dates?city=${city}`).then((r) => r.json()).then((j) => live && setNext(j)).catch(() => {});
    return () => { live = false; };
  }, [city]);

  const shown = regions.filter((r) => !region || r.id === region);
  return (
    <>
      <div className="vl-bar">
        <div className="chip-row" role="tablist" aria-label="Region">
          {[{ id: "", name: labels.all }, ...regions].map((r) => (
            <button key={r.id || "all"} role="tab" aria-selected={region === r.id} className={`chip${region === r.id ? " on" : ""}`} onClick={() => setRegion(r.id)}>{r.name}</button>
          ))}
        </div>
        <label className="vl-city">
          <span className="label">{labels.city}</span>
          <select value={city} onChange={(e) => setCity(e.target.value)}>
            {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      </div>
      {shown.map((r) => {
        const list = items.filter((v) => v.region === r.id);
        if (!list.length) return null;
        return (
          <section key={r.id} className="vl-group">
            <h2>{r.name}</h2>
            <ul className="vrat-list">
              {list.map((v) => {
                const o = next?.next[v.slug];
                const isToday = o && next && (o.a ?? o.d) <= next.today && (o.b ?? o.d) >= next.today;
                return (
                  <li key={v.slug}>
                    <Link href={`/${lang}/vrat/${v.slug}`}>
                      <span className="vl-icon" aria-hidden="true"><HinduIcon name={v.glyph} size={30} /></span>
                      <span className="vl-text">
                        <span className="label">{v.deity}</span>
                        <b>{v.name}</b>
                        <span className="muted vl-about">{v.about}</span>
                        <span className="vl-next">
                          {!next ? <span className="sk-line" style={{ width: 140, height: 12, margin: 0 }} />
                            : isToday ? <em>● {labels.today}</em>
                            : o ? <>{labels.next}: {fmtDay(o.a ?? o.d, lang)}</> : v.day}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
