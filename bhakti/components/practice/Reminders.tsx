"use client";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { fill, pt } from "@/lib/i18n-practice";
import { post } from "@/lib/practice-client";
import { REMINDER_KINDS } from "@/lib/practice";
import { qt } from "@/lib/i18n-quiz";
import { st } from "@/lib/i18n-sankalp";

type Prefs = { city: string; tradition: string; kinds: string[]; email_on: boolean; lang: string };
type Fam = { id: string; label: string; kind: string; greg_date: string; city: string; tithi: number; month_index: number; next_date: string | null };

const MONTHS = {
  en: ["Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Ashvin", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna"],
  hi: ["चैत्र", "वैशाख", "ज्येष्ठ", "आषाढ़", "श्रावण", "भाद्रपद", "आश्विन", "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुन"],
  bn: ["চৈত্র", "বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন"],
};
const TITHI = {
  en: ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima", "Amavasya"],
  hi: ["प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पंचमी", "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी", "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "पूर्णिमा", "अमावस्या"],
  bn: ["প্রতিপদ", "দ্বিতীয়া", "তৃতীয়া", "চতুর্থী", "পঞ্চমী", "ষষ্ঠী", "সপ্তমী", "অষ্টমী", "নবমী", "দশমী", "একাদশী", "দ্বাদশী", "ত্রয়োদশী", "চতুর্দশী", "পূর্ণিমা", "অমাবস্যা"],
};
const PAK = { en: ["Shukla", "Krishna"], hi: ["शुक्ल", "कृष्ण"], bn: ["শুক্ল", "কৃষ্ণ"] };
export const tithiName = (t: number, m: number, lang: Lang) =>
  `${MONTHS[lang][m]} ${PAK[lang][t <= 15 ? 0 : 1]} ${t === 30 ? TITHI[lang][15] : TITHI[lang][(t - 1) % 15]}`;
const fmtDate = (d: string | null, lang: Lang) =>
  d ? new Date(d + "T12:00:00Z").toLocaleDateString(lang === "en" ? "en-IN" : lang === "hi" ? "hi-IN" : "bn-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "—";

export function ReminderSettings({ lang, initial, email, cities }: { lang: Lang; initial: Prefs | null; email: string | null; cities: { id: string; name: string }[] }) {
  const p = pt(lang);
  const [s, setS] = useState<Prefs>(initial ?? { city: "kolkata", tradition: "smarta", kinds: ["ekadashi", "purnima", "amavasya", "family", "sankalp", "japa"], email_on: false, lang });
  const [msg, setMsg] = useState("");
  const toggle = (k: string) => setS((x) => ({ ...x, kinds: x.kinds.includes(k) ? x.kinds.filter((y) => y !== k) : [...x.kinds, k] }));
  const save = async () => {
    setMsg(p.saving);
    const r = await post("/api/practice/reminders", s);
    setMsg(r.ok ? p.saved : r.error === "slow_down" ? p.slowDown : p.failed);
  };
  const label: Record<string, string> = { ekadashi: p.ekadashi, purnima: p.purnima, amavasya: p.amavasya, family: p.familyKind, sankalp: st(lang).mySankalps, japa: qt(lang).remJapa };
  return (
    <div className="form-grid">
      <label>{p.city}<select value={s.city} onChange={(e) => setS({ ...s, city: e.target.value })}>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label>{p.tradition}<select value={s.tradition} onChange={(e) => setS({ ...s, tradition: e.target.value })}><option value="smarta">{p.smarta}</option><option value="vaishnava">{p.vaishnava}</option></select></label>
      <fieldset className="checks">{REMINDER_KINDS.map((k) => <label key={k}><input type="checkbox" checked={s.kinds.includes(k)} onChange={() => toggle(k)} />{label[k]}</label>)}</fieldset>
      <label className="inline"><input type="checkbox" checked={s.email_on} disabled={!email} onChange={(e) => setS({ ...s, email_on: e.target.checked, lang })} />{p.emailOn}</label>
      {email && <span className="mono muted" style={{ fontSize: 12 }}>{fill(p.emailTo, { e: email })}</span>}
      <div><button type="button" className="btn solid" onClick={save}>{p.save}</button> <span className="mono muted" style={{ fontSize: 12 }}>{msg}</span></div>
    </div>
  );
}

export function FamilyDates({ lang, initial, cities, defaultCity }: { lang: Lang; initial: Fam[]; cities: { id: string; name: string }[]; defaultCity: string }) {
  const p = pt(lang);
  const [rows, setRows] = useState<Fam[]>(initial);
  const [f, setF] = useState({ label: "", kind: "birthday", date: "", city: defaultCity });
  const [msg, setMsg] = useState("");
  const add = async () => {
    setMsg(p.saving);
    const r = await post<{ row: Fam }>("/api/practice/family", { action: "add", ...f });
    if (!r.ok) return setMsg(r.error === "too_many" ? "30 max" : r.error === "slow_down" ? p.slowDown : p.failed);
    setRows((x) => [...x, r.row].sort((a, b) => String(a.next_date).localeCompare(String(b.next_date))));
    setF({ ...f, label: "", date: "" });
    setMsg("");
  };
  const del = async (id: string) => {
    const r = await post("/api/practice/family", { action: "delete", id });
    if (r.ok) setRows((x) => x.filter((y) => y.id !== id));
  };
  const kinds: Record<string, string> = { birthday: p.birthday, anniversary: p.anniversary, shraddha: p.shraddha, other: p.other };
  return (
    <div>
      {rows.length > 0 && (
        <ul className="family-list">
          {rows.map((r) => (
            <li key={r.id}>
              <div><b>{r.label}</b> <span className="pill">{kinds[r.kind]}</span><br /><span className="muted">{tithiName(r.tithi, r.month_index, lang)}</span></div>
              <div className="mono" style={{ textAlign: "right" }}>{p.next}: <b>{fmtDate(r.next_date, lang)}</b><br /><button type="button" className="linkish" onClick={() => del(r.id)}>{p.remove}</button></div>
            </li>
          ))}
        </ul>
      )}
      <div className="form-grid">
        <label>{p.label}<input value={f.label} maxLength={60} onChange={(e) => setF({ ...f, label: e.target.value })} /></label>
        <label>{p.kind}<select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>{Object.entries(kinds).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>{p.dateHappened}<input type="date" value={f.date} min="1900-01-01" onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        <label>{p.city}<select value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <div><button type="button" className="btn solid" disabled={!f.label.trim() || !f.date} onClick={add}>{p.add}</button> <span className="mono muted" style={{ fontSize: 12 }}>{msg}</span></div>
      </div>
      <p className="mono muted" style={{ fontSize: 12 }}>{p.tithiNote}</p>
    </div>
  );
}
