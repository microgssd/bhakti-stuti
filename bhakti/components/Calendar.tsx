"use client";
import { useEffect, useMemo, useState } from "react";
import { num, t, type Lang } from "@/lib/i18n";
import Link from "next/link";
import ReminderBox from "./ReminderBox";
import { cityName } from "@/lib/city-names";
import { fillT, pujaDays, pujaName, stampText, tithiName, TX, dayText, type EkRow, type Puja } from "@/lib/utsav-text";
import { EkadashiRow, EkDetails, PujaDetails, PujaRow } from "./timings/Rows";

type City = { id: string; name: string; tz: string };
type Ek = { date: string; name: { en: string; hi: string; bn: string }; paksha: string; month: { index: number; adhika: boolean }; parana: { date: string; start: string; end: string | null }; note?: string; tithiStart: string; tithiEnd: string };
type Moon = { kind: "purnima" | "amavasya"; date: string; tithiStart: string; tithiEnd: string };
type Data = { city: City; today: string; year: number; month: number; days: { date: string; tithi: number; flags: string[] }[]; monthEkadashis: Ek[]; upcoming: Ek[]; monthMoon: Moon[]; moon: Moon[]; pujas: Puja[] };
const asRow = (e: Ek): EkRow => ({ d: e.date, name: e.name, paksha: e.paksha as EkRow["paksha"], tithiStart: e.tithiStart, tithiEnd: e.tithiEnd, ps: e.parana.start, pe: e.parana.end });

const WD = { en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], hi: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"], bn: ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"] };

export default function Calendar({ lang, cities }: { lang: Lang; cities: City[] }) {
  const d = t(lang).calendar;
  const [city, setCity] = useState("kolkata");
  const [trad, setTrad] = useState<"smarta" | "vaishnava">("smarta");
  const [ym, setYm] = useState<{ y: number; m: number } | null>(null);
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    try { const c = localStorage.getItem("bhakti-city"); if (c) setCity(c); const tr = localStorage.getItem("bhakti-trad"); if (tr === "vaishnava") setTrad(tr); } catch {}
  }, []);
  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams({ city, tradition: trad, ...(ym ? { year: String(ym.y), month: String(ym.m) } : {}) });
    fetch(`/api/panchang?${q}`).then((r) => r.json()).then((j: Data) => { setData(j); if (!ym) setYm({ y: j.year, m: j.month }); }).finally(() => setLoading(false));
    try { localStorage.setItem("bhakti-city", city); localStorage.setItem("bhakti-trad", trad); } catch {}
  }, [city, trad, ym]);

  const loc = lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN";
  const tz = data?.city.tz ?? "Asia/Kolkata";
  const full = (iso: string) => stampText(iso, tz, lang);
  const dateL = (ymd: string) => new Date(ymd + "T12:00:00Z").toLocaleDateString(loc, { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" });
  const ekByDate = useMemo(() => new Map((data?.monthEkadashis ?? []).map((e) => [e.date, e])), [data]);
  const moonByDate = useMemo(() => new Map((data?.monthMoon ?? []).map((m) => [m.date, m])), [data]);
  const pujaByDate = useMemo(() => { const m = new Map<string, { id: string; p: Puja }[]>(); for (const p of data?.pujas ?? []) for (const x of pujaDays(p)) m.set(x.d, [...(m.get(x.d) ?? []), { id: x.id, p }]); return m; }, [data]);
  const first = data ? new Date(Date.UTC(data.year, data.month - 1, 1)).getUTCDay() : 0;
  const monthTitle = ym ? new Date(Date.UTC(ym.y, ym.m - 1, 15)).toLocaleDateString(loc, { month: "long", year: "numeric", timeZone: "UTC" }) : "";
  const shift = (n: number) => { setPicked(null); if (ym) setYm({ y: ym.m + n > 12 ? ym.y + 1 : ym.m + n < 1 ? ym.y - 1 : ym.y, m: ((ym.m - 1 + n + 12) % 12) + 1 }); };
  const ekName = (e: Ek) => `${lang === "en" ? e.name.en : e.name[lang]} ${d.ekadashi}`;
  const x = TX[lang], ctx = { lang, tz, city: data?.city.id ?? city, trad };
  const day = data?.days.find((q) => q.date === picked);
  const inMonth = data ? [
    ...data.monthEkadashis.map((e) => ({ d: e.date, el: <EkadashiRow key={`${data.city.id}${trad}${e.date}`} e={asRow(e)} c={ctx} today={data.today} /> })),
    ...data.pujas.map((p) => ({ d: p.d, el: <PujaRow key={`${data.city.id}${p.id}${data.year}`} p={p} c={ctx} today={data.today} /> })),
  ].sort((a, b) => a.d.localeCompare(b.d)) : [];

  return (
    <>
      <div className="cal-controls">
        <label>{d.city}
          <select value={city} onChange={(e) => setCity(e.target.value)}>{cities.map((c) => <option key={c.id} value={c.id}>{cityName(c, lang)}</option>)}</select>
        </label>
        <label>{d.tradition}
          <select value={trad} onChange={(e) => setTrad(e.target.value as "smarta" | "vaishnava")}><option value="smarta">{d.smarta}</option><option value="vaishnava">{d.vaishnava}</option></select>
        </label>
        <span className="mono muted" aria-live="polite">{loading ? "…" : ""}</span>
      </div>

      <div className="split" style={{ paddingTop: 8 }}>
        <section aria-label={monthTitle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <button className="btn" onClick={() => shift(-1)} aria-label={d.prevMonth}>←</button>
            <h2 style={{ margin: 0, fontSize: 26, fontWeight: 900 }}>{monthTitle}</h2>
            <button className="btn" onClick={() => shift(1)} aria-label={d.nextMonth}>→</button>
          </div>
          <div className="cal-grid">
            {WD[lang].map((w) => <div key={w} className="wd">{w}</div>)}
            {Array.from({ length: first }, (_, i) => <div key={`b${i}`} aria-hidden="true" />)}
            {data?.days.map((day) => {
              const ek = ekByDate.get(day.date);
              const isToday = day.date === data.today;
              const pj = pujaByDate.get(day.date), moon = moonByDate.get(day.date);
              return (
                <button type="button" key={day.date} className={`cell ${ek ? "ek" : ""} ${pj ? "pj" : ""} ${isToday ? "today" : ""} ${picked === day.date ? "on" : ""}`} aria-pressed={picked === day.date} onClick={() => setPicked(picked === day.date ? null : day.date)}>
                  <span className="d">{num(Number(day.date.slice(8)), lang)}</span>
                  {ek && <span className="tag">{ekName(ek)}</span>}
                  {pj?.map((x) => <span key={x.id} className="tag pjt">{pujaName(x.id, lang).split(" (")[0]}</span>)}
                  {moon && <span className="tag" style={{ color: "var(--moon-ink, #2f4f8a)" }}>{moon.kind === "purnima" ? `○ ${d.purnima}` : `● ${d.amavasya}`}</span>}
                  {isToday && <span className="mono">{d.today}</span>}
                </button>
              );
            })}
          </div>
          {data && day && (
            <div className="tm cal-day" aria-live="polite">
              <div className="cal-day-h"><h3>{dayText(day.date, lang, { weekday: "long", day: "numeric", month: "long" })}</h3><button type="button" onClick={() => setPicked(null)}>{x.close}</button></div>
              <p className="cal-day-t">{x.sunrise}: <b>{tithiName(day.tithi)[lang]}</b>{day.tithi !== 15 && day.tithi !== 30 && `, ${day.tithi < 15 ? x.shukla : x.krishna}`}</p>
              {ekByDate.get(day.date) && <><h4>{ekName(ekByDate.get(day.date)!)}</h4><EkDetails e={asRow(ekByDate.get(day.date)!)} c={ctx} /></>}
              {moonByDate.get(day.date) && !(pujaByDate.get(day.date) ?? []).some((q) => q.p.t === day.tithi) && <><h4>{moonByDate.get(day.date)!.kind === "purnima" ? d.purnima : d.amavasya}</h4><p className="cal-day-t">{full(moonByDate.get(day.date)!.tithiStart)} – {full(moonByDate.get(day.date)!.tithiEnd)}</p></>}
              {[...new Set((pujaByDate.get(day.date) ?? []).map((q) => q.p))].map((p) => <div key={p.id}><h4>{pujaName(p.id, lang)}</h4><PujaDetails p={p} c={ctx} /></div>)}
            </div>
          )}
          {data && (
            <div className="tm cal-month">
              <h3>{x.month}</h3>
              {inMonth.length ? inMonth.map((r) => r.el) : <p className="muted">{x.none}</p>}
              <Link className="tm-link" href={`/${lang}/timings?year=${data.year}`}>{fillT(x.link, { y: num(data.year, lang) })}</Link>
            </div>
          )}
        </section>

        <section>
          <h2 style={{ margin: "0 0 12px", fontSize: 26, fontWeight: 900 }}>{d.upcoming}</h2>
          <div className="tm">{data?.upcoming.map((e) => <EkadashiRow key={`${data.city.id}${trad}${e.date}`} e={asRow(e)} c={ctx} today={data.today} month />)}</div>
          <h2 style={{ margin: "28px 0 12px", fontSize: 26, fontWeight: 900 }}>{t(lang).moon.upcomingMoon}</h2>
          <ul className="ek-list">
            {data?.moon.map((m) => (
              <li key={m.kind + m.date}>
                <span className="label" style={{ fontSize: 13 }}>{dateL(m.date)}</span>
                <span style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <b style={{ fontSize: 20 }}>{m.kind === "purnima" ? `○ ${d.purnima}` : `● ${d.amavasya}`}</b>
                  <span className="mono muted">{full(m.tithiStart)} → {full(m.tithiEnd)}</span>
                </span>
              </li>
            ))}
          </ul>
          <div id="reminders" style={{ marginTop: 28, border: "2px solid var(--rule)", padding: 20, scrollMarginTop: 20 }}><ReminderBox lang={lang} /></div>
          <div style={{ marginTop: 24 }}>
            <h3 style={{ margin: "0 0 8px", fontSize: 18 }}>{d.rules}</h3>
            <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8 }}>{d.rulesList.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
          <p className="notice" style={{ marginTop: 20 }}>{d.disclaimer}</p>
        </section>
      </div>
    </>
  );
}
