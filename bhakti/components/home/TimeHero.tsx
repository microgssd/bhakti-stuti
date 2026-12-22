"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { num, type Lang } from "@/lib/i18n";
import { abhijit, GREET, KALA, kalas } from "@/lib/kala";

export type HeroCity = { id: string; name: string; lat: number; lon: number; tz: string };
const NAMES: Record<string, [string, string]> = {
  kolkata: ["कोलकाता", "কলকাতা"], delhi: ["नई दिल्ली", "নয়াদিল্লি"], mumbai: ["मुंबई", "মুম্বই"], bengaluru: ["बेंगलुरु", "বেঙ্গালুরু"], chennai: ["चेन्नई", "চেন্নাই"], hyderabad: ["हैदराबाद", "হায়দরাবাদ"], varanasi: ["वाराणसी", "বারাণসী"],
  guwahati: ["गुवाहाटी", "গুয়াহাটি"], dhaka: ["ढाका", "ঢাকা"], kathmandu: ["काठमांडू", "কাঠমান্ডু"], london: ["लंदन", "লন্ডন"], toronto: ["टोरंटो", "টরন্টো"], calgary: ["कैलगरी", "ক্যালগেরি"], newyork: ["न्यूयॉर्क", "নিউ ইয়র্ক"],
};
const T = {
  en: { until: (t: string) => `until ${t}`, next: "Next", day: "Today’s Vedic hours", sub: "Worked out from sunrise and sunset in", city: "City", close: "Close", abhijit: "Abhijit muhurta", now: "Now", hm: (h: string, m: string) => `${h} h ${m} min left`, m: (m: string) => `${m} min left` },
  hi: { until: (t: string) => `${t} तक`, next: "आगे", day: "आज के वैदिक काल", sub: "सूर्योदय और सूर्यास्त के अनुसार:", city: "शहर", close: "बंद करें", abhijit: "अभिजित मुहूर्त", now: "अभी", hm: (h: string, m: string) => `${h} घं ${m} मि शेष`, m: (m: string) => `${m} मि शेष` },
  bn: { until: (t: string) => `${t} পর্যন্ত`, next: "এরপর", day: "আজকের বৈদিক কাল", sub: "সূর্যোদয় ও সূর্যাস্ত অনুসারে:", city: "শহর", close: "বন্ধ করুন", abhijit: "অভিজিৎ মুহূর্ত", now: "এখন", hm: (h: string, m: string) => `${h} ঘ ${m} মি বাকি`, m: (m: string) => `${m} মি বাকি` },
} as const;
const LOCALE = { en: "en-IN", hi: "hi-IN", bn: "bn-IN" } as const;
const ZONE_ALIAS: Record<string, string> = { "Asia/Calcutta": "Asia/Kolkata", "Asia/Katmandu": "Asia/Kathmandu" };

function firstCity(cities: HeroCity[]) {
  try { const c = cities.find((x) => x.id === localStorage.getItem("bhakti-city")); if (c) return c; } catch {}
  const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return cities.find((c) => c.tz === (ZONE_ALIAS[z] ?? z)) ?? cities[0];
}
function local(at: number, tz: string) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" }).formatToParts(at);
  const g = (t: string) => Number(p.find((x) => x.type === t)!.value);
  return { y: g("year"), m: g("month"), d: g("day"), h: g("hour"), min: g("minute") };
}

/** The text over the Home hero's painting: greeting by the time of day, the clock, and the current and next Vedic part of the day. */
export default function TimeHero({ lang, cities }: { lang: Lang; cities: HeroCity[] }) {
  const d = T[lang];
  const sid = useId().replace(/:/g, "");
  const [now, setNow] = useState<number | null>(null);
  const [city, setCity] = useState<HeroCity>(cities[0]);
  const dlg = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setCity(firstCity(cities));
    const tick = () => setNow(Date.now());
    tick();
    // On the minute, so the clock never lags.
    let t = 0;
    const loop = () => { t = window.setTimeout(() => { tick(); loop(); }, 60000 - (Date.now() % 60000) + 30); };
    loop();
    document.addEventListener("visibilitychange", tick);
    return () => { clearTimeout(t); document.removeEventListener("visibilitychange", tick); };
  }, [cities]);

  const day = now === null ? null : local(now, city.tz);
  const list = useMemo(() => (day ? kalas(day.y, day.m, day.d, city.lat, city.lon) : []), [day?.y, day?.m, day?.d, city]); // eslint-disable-line react-hooks/exhaustive-deps
  const i = now === null ? -1 : list.findIndex((k) => now >= k.from && now < k.to);
  const cur = list[i], next = list[i + 1];

  const clock = (at: number): [string, string] => { const x = local(at + 30000, city.tz); return [`${num(x.h % 12 || 12, lang)}:${num(String(x.min).padStart(2, "0"), lang)}`, x.h < 12 ? "am" : "pm"]; };
  const span = (a: number, b: number) => { const x = clock(a), y = clock(b); return x[1] === y[1] ? `${x[0]} – ${y.join(" ")}` : `${x.join(" ")} – ${y.join(" ")}`; };
  const place = lang === "en" ? city.name : NAMES[city.id]?.[lang === "hi" ? 0 : 1] ?? city.name;
  if (!cur || !next || now === null || !day) return <div className="th" aria-busy="true"><p className="th-h">{lang === "en" ? "Namaste" : lang === "hi" ? "नमस्ते" : "নমস্কার"}</p></div>;

  const left = Math.max(1, Math.ceil((cur.to - now) / 60000));
  const from = clock(cur.from), to = clock(cur.to), tm = clock(now - 30000);
  const pct = Math.min(100, ((now - cur.from) / (cur.to - cur.from)) * 100);
  const start = Math.floor(i / 11) * 11;
  const [ab1, ab2] = abhijit(cur);
  return (
    <div className="th">
      <p className="th-h">{GREET[KALA[cur.id].greet][lang]}</p>
      {/* Phones: one line under the greeting; tapping anywhere on the painting opens the day's hours. */}
      <button type="button" className="th-m" onClick={() => dlg.current?.showModal()} aria-haspopup="dialog">
        <span>{KALA[cur.id].name[lang]}, {d.until(to.join(" "))}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>
      <p className="th-d">{new Date(now).toLocaleDateString(LOCALE[lang], { weekday: "long", day: "numeric", month: "long", timeZone: city.tz })}, {place}</p>
      <time className="th-ck">{tm[0]}<small>{tm[1]}</small></time>
      <p className="th-nm"><b>{KALA[cur.id].name[lang]}</b> <i lang={lang === "en" ? "hi" : "en"}>{KALA[cur.id].name[lang === "en" ? "hi" : "en"]}</i></p>
      <p className="th-no">{KALA[cur.id].note[lang]}</p>
      <div className="th-br"><i className="th-bk" aria-hidden="true" /><span>{from.join(" ")}</span><em aria-hidden="true" /><span>{to.join(" ")}</span><i className="th-bk r" aria-hidden="true" /></div>
      <div className="th-ln" aria-hidden="true"><u style={{ width: `${pct}%` }} /></div>
      <p className="th-lf">{left >= 60 ? d.hm(num(Math.floor(left / 60), lang), num(left % 60, lang)) : d.m(num(left, lang))}</p>
      <button type="button" className="th-nx" onClick={() => dlg.current?.showModal()} aria-haspopup="dialog">
        <span>{d.next}</span> <b>{KALA[next.id].name[lang]}</b> <span className="r">{span(next.from, next.to)}</span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
      </button>
      <dialog ref={dlg} className="th-day" aria-labelledby={`${sid}d`} onClick={(e) => { if (e.target === dlg.current) dlg.current?.close(); }}>
        <div className="th-day-in">
          <header><h2 id={`${sid}d`}>{d.day}</h2><button type="button" onClick={() => dlg.current?.close()} aria-label={d.close}>×</button></header>
          <label>{d.sub}
            <select aria-label={d.city} value={city.id} onChange={(e) => { const c = cities.find((x) => x.id === e.target.value); if (c) { setCity(c); try { localStorage.setItem("bhakti-city", c.id); } catch {} } }}>
              {cities.map((c) => <option key={c.id} value={c.id}>{lang === "en" ? c.name : NAMES[c.id]?.[lang === "hi" ? 0 : 1] ?? c.name}</option>)}
            </select>
          </label>
          <ol>
            {list.slice(start, start + 11).map((k) => (
              <li key={k.id} className={k === cur ? "on" : ""} aria-current={k === cur ? "time" : undefined}>
                <div><b>{KALA[k.id].name[lang]}</b><small>{KALA[k.id].note[lang]}</small>{k.id === "madhyahna" && <small>{d.abhijit} {span(ab1, ab2)}</small>}</div>
                <span>{span(k.from, k.to)}</span>
              </li>
            ))}
          </ol>
        </div>
      </dialog>
    </div>
  );
}
