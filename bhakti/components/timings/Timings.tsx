"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import VidhiArt from "@/components/icons/VidhiArt";
import { MoonArt } from "@/components/home/MoonArt";
import { cityName } from "@/lib/city-names";
import { num, type Lang } from "@/lib/i18n";
import { clockOf, dayText, ekName, fillT, inDays, MOON, pujaName, TX, type EkRow, type MoonRow, type Timings as Data } from "@/lib/utsav-text";
import { EkadashiRow, EkDetails, MoonDayRow, MoonDetails, PujaDetails, PujaRow } from "./Rows";

type City = { id: string; name: string; tz: string };
type Tab = "ekadashi" | "moon" | "puja";
const PHOTO: Record<string, string> = { durga: "durga", mahalaya: "durga", annapurna: "durga", jagaddhatri: "durga", kali: "kali", phalaharini: "kali", shivratri: "shiva-dhyana", janmashtami: "krishna-bansuri", dol: "krishna-bansuri", ras: "krishna-bansuri" };
const ICON: Record<string, string> = { saraswati: "book", ganesh: "modak", diwali: "lotus", kojagari: "lotus", rath: "vehicle", vishwakarma: "vehicle", "makar-sankranti": "sun", chhath: "sun", buddha: "moon", rakhi: "hands", jamai: "mango" };

/** The timings of a year: the next one in full, then the whole year month by month. */
export default function Timings({ lang, cities, first, today: serverToday, years }: { lang: Lang; cities: City[]; first: Data; today: string; years: number[] }) {
  const t = TX[lang];
  const [tab, setTab] = useState<Tab>("ekadashi");
  const [city, setCity] = useState(first.city);
  const [trad, setTrad] = useState<"smarta" | "vaishnava">("smarta");
  const [year, setYear] = useState(first.year);
  const [data, setData] = useState(first);
  const [failed, setFailed] = useState(false);
  const [today, setToday] = useState(serverToday);
  const [jump, setJump] = useState<string | null>(null);
  const [now, setNow] = useState(""); // the reader's clock, once the page is open
  const ready = useRef(false);

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    try {
      const c = q.get("city") || localStorage.getItem("bhakti-city"); if (c && cities.some((x) => x.id === c)) setCity(c);
      if ((q.get("tradition") || localStorage.getItem("bhakti-trad")) === "vaishnava") setTrad("vaishnava");
    } catch {}
    const y = Number(q.get("year")); if (years.includes(y)) setYear(y);
    if (q.get("show") === "puja" || q.get("show") === "moon") setTab(q.get("show") as Tab);
    if (location.hash.startsWith("#p-")) { setTab("puja"); setJump(location.hash.slice(1)); } else if (location.hash.startsWith("#m-")) { setTab("moon"); setJump(location.hash.slice(1)); } else if (location.hash.startsWith("#e-")) setJump(location.hash.slice(1));
    ready.current = true;
  }, [cities, years]);

  const load = useCallback(() => {
    if (data.city === city && data.year === year) { setFailed(false); return; }
    let live = true;
    setFailed(false);
    fetch(`/api/timings?year=${year}&city=${city}`).then((r) => { if (!r.ok) throw 0; return r.json(); }).then((j: Data) => { if (live) setData(j); }).catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [city, year, data.city, data.year]);
  useEffect(load, [load]);
  useEffect(() => { if (ready.current) try { localStorage.setItem("bhakti-city", city); localStorage.setItem("bhakti-trad", trad); } catch {} }, [city, trad]);

  // What is on screen always belongs to the city and year of the loaded times.
  const shown = cities.find((c) => c.id === data.city) ?? cities[0];
  const tz = shown.tz, name = cityName(shown, lang);
  useEffect(() => { const at = new Date().toISOString(); setNow(at); setToday(clockOf(at, tz).day); }, [tz]);
  useEffect(() => {
    if (!jump || data.city !== city || data.year !== year) return;
    const el = document.getElementById(jump);
    if (el) { el.scrollIntoView({ block: "center" }); el.querySelector<HTMLButtonElement>("button[aria-expanded=false]")?.click(); setJump(null); }
  }, [jump, data, city, year, tab]);

  const c = { lang, tz, city: data.city, trad };
  const list = data.ek[trad], rest = data.ek[trad === "smarta" ? "vaishnava" : "smarta"];
  const other = (e: EkRow) => rest.find((o) => Math.abs(Date.parse(o.d) - Date.parse(e.d)) < 3 * 86400_000);
  const nextE = list.find((e) => e.d >= today), nextP = data.pujas.find((p) => (p.e ?? p.d) >= today);
  const moons = data.moon ?? [];
  // A tithi that has already ended today is not the next one.
  const nextM = moons.find((m) => m.d >= today && (!now || m.te > now));
  const onMoon = (m: MoonRow) => data.pujas.filter((x) => x.d === m.d && x.t === (m.k === "purnima" ? 15 : 30)).map((x) => pujaName(x.id, lang));

  const months = Array.from({ length: 12 }, (_, i) => {
    const key = `${data.year}-${String(i + 1).padStart(2, "0")}`;
    const rows = tab === "ekadashi"
      ? list.filter((e) => e.d.startsWith(key)).map((e) => <EkadashiRow key={`${data.city}${trad}${e.d}`} e={e} other={other(e)} c={c} today={today} id={`e-${e.d}`} />)
      : tab === "moon" ? moons.filter((m) => m.d.startsWith(key)).map((m) => <MoonDayRow key={`${data.city}${m.d}`} m={m} pujas={onMoon(m)} c={c} today={today} />)
      : data.pujas.filter((p) => p.d.startsWith(key)).map((p) => <PujaRow key={`${data.city}${p.id}`} p={p} c={c} today={today} id={`p-${p.id}`} />);
    return rows.length ? <section key={key}><h3>{dayText(`${key}-15`, lang, { month: "long" })}</h3>{rows}</section> : null;
  });
  const next = tab === "ekadashi" ? nextE && { d: nextE.d, title: ekName(nextE, lang), k: t.nextE } : tab === "moon" ? nextM && { d: nextM.d, title: MOON[nextM.k][lang], k: fillT(MOON.next[lang], { m: MOON[nextM.k][lang] }) } : nextP && { d: nextP.d, title: pujaName(nextP.id, lang), k: t.nextP };
  const fullDay = (d: string) => dayText(d, lang, { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="tm" data-lang={lang}>
      <div className="tm-top">
        <div className="tm-tabs" role="tablist" aria-label={t.title}>
          {(["ekadashi", "moon", "puja"] as const).map((k) => <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}>{k === "ekadashi" ? t.tabE : k === "moon" ? MOON.tab[lang] : t.tabP}</button>)}
        </div>
        <div className="tm-pick">
          <label><span>{t.city}</span><select value={city} onChange={(e) => setCity(e.target.value)}>{cities.map((x) => <option key={x.id} value={x.id}>{cityName(x, lang)}</option>)}</select></label>
          {tab === "ekadashi" && <label><span>{t.trad}</span><select value={trad} onChange={(e) => setTrad(e.target.value as typeof trad)}><option value="smarta">{t.smarta}</option><option value="vaishnava">{t.vaishnava}</option></select></label>}
          <label><span>{t.year}</span><select value={year} onChange={(e) => setYear(Number(e.target.value))}>{years.map((y) => <option key={y} value={y}>{num(y, lang)}</option>)}</select></label>
        </div>
      </div>
      {failed && <p className="notice" role="alert">{t.fail} <button type="button" className="btn" onClick={load}>{t.retry}</button></p>}

      {next && data.year === first.year && (
        <article className="tm-next">
          <div className="tm-art" aria-hidden="true">
            {tab === "ekadashi" ? <MoonArt kind="ekadashi" paksha={nextE!.paksha} /> : tab === "moon" ? <MoonArt kind={nextM!.k} /> : PHOTO[nextP!.id] ? <img src={`/img/darshan/${PHOTO[nextP!.id]}-wide.webp`} alt="" loading="lazy" /> : <VidhiArt main={ICON[nextP!.id] ?? "diya"} left="kalash" right="lotus" tone="night" height={400} />}
          </div>
          <div className="tm-body">
            <p className="tm-kick"><span>{next.k}, {inDays(today, next.d, lang)}</span><small>{name}</small></p>
            <h2>{tab === "puja" && nextP!.e ? `${dayText(nextP!.d, lang)} – ${dayText(nextP!.e, lang)}` : fullDay(next.d)}</h2>
            <h3>{next.title}</h3>
            {tab === "ekadashi" ? <EkDetails e={nextE!} other={other(nextE!)} c={c} /> : tab === "moon" ? <MoonDetails m={nextM!} pujas={onMoon(nextM!)} c={c} /> : <PujaDetails p={nextP!} c={c} />}
          </div>
        </article>
      )}

      <header className="tm-head">
        <h2>{fillT(tab === "ekadashi" ? t.allE : tab === "moon" ? MOON.all[lang] : t.allP, { y: num(data.year, lang) })}</h2>
        <p>{fillT(tab === "ekadashi" ? t.subE : tab === "moon" ? MOON.sub[lang] : t.subP, { n: num(list.length, lang), c: name })}</p>
      </header>
      <div className="tm-cols"><div>{months.slice(0, 6)}</div><div>{months.slice(6)}</div></div>
      <p className="tm-foot">{t.note}</p>
      <p><Link className="tm-link" href={`/${lang}/calendar`}>{t.cal}</Link></p>
    </div>
  );
}
