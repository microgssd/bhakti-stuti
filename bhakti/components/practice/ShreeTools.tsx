"use client";
import Link from "next/link";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";
import { post } from "@/lib/practice-client";
import { MARK } from "@/lib/shree-mark";

type Plan = { inputs: Record<string, unknown>; plan: string; created_at: string } | null;
type Src = { cite: string; label: string; href: string };

/** Turns [[VASTU kitchen]] marks into links to the cited notes. */
export function CitedText({ text, sources, lang }: { text: string; sources: Src[]; lang: Lang }) {
  const by = new Map(sources.map((s) => [s.cite, s]));
  const out: React.ReactNode[] = [];
  let last = 0, m: RegExpExecArray | null;
  const re = new RegExp(MARK.source, "g");
  while ((m = re.exec(text))) {
    out.push(text.slice(last, m.index));
    const s = by.get(m[1]);
    if (s) out.push(<Link key={m.index} className="cite" href={`/${lang}${s.href}`} title={s.label}>{s.cite.replace("VASTU ", "")}</Link>);
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return <div className="msg-ai" style={{ whiteSpace: "pre-wrap" }}>{out}</div>;
}

export function SadhanaPlan({ lang, initial }: { lang: Lang; initial: Plan }) {
  const p = pt(lang);
  const [plan, setPlan] = useState<Plan>(initial);
  const [f, setF] = useState({ minutes: 20, goal: "peace", deity: "any", note: "" });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const make = async () => {
    setBusy(true); setMsg("");
    const r = await post<{ plan: Plan }>("/api/shree/sadhana", { ...f, lang });
    setBusy(false);
    if (r.ok) setPlan(r.plan);
    else setMsg(r.error === "monthly_limit" ? p.monthlyLimit : r.error === "daily_limit" ? p.dailyLimitShort : r.error === "slow_down" ? p.slowDown : p.failed);
  };
  return (
    <div>
      {plan && <div className="plan-text">{plan.plan}</div>}
      <div className="form-grid">
        <label>{p.minutes}<select value={f.minutes} onChange={(e) => setF({ ...f, minutes: Number(e.target.value) })}>{[10, 15, 20, 30, 45, 60].map((n) => <option key={n} value={n}>{n} min</option>)}</select></label>
        <label>{p.goal}<select value={f.goal} onChange={(e) => setF({ ...f, goal: e.target.value })}>{Object.entries(p.goals).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>{p.deity}<select value={f.deity} onChange={(e) => setF({ ...f, deity: e.target.value })}>{Object.entries(p.deities).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <label>{p.yourWords}<input value={f.note} maxLength={200} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
        <div><button type="button" className="btn solid" disabled={busy} onClick={make}>{busy ? p.making : p.makePlan}</button> <span className="mono" style={{ fontSize: 12, color: "#c4211a" }}>{msg}</span></div>
      </div>
    </div>
  );
}

export function VastuCheck({ lang }: { lang: Lang }) {
  const p = pt(lang);
  const [type, setType] = useState("house");
  const [facing, setFacing] = useState("E");
  const [rooms, setRooms] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ text: string; sources: Src[] } | null>(null);
  const [msg, setMsg] = useState("");
  const dirs = Object.entries(p.dirs);
  const run = async () => {
    setBusy(true); setMsg(""); setRes(null);
    const r = await post<{ text: string; sources: Src[] }>("/api/shree/vastu", { type, facing, rooms, lang });
    setBusy(false);
    if (r.ok) setRes({ text: r.text, sources: r.sources });
    else setMsg(r.error === "vastu_limit" ? p.vastuLimit : r.error === "daily_limit" ? p.dailyLimitShort : r.error === "slow_down" ? p.slowDown : p.failed);
  };
  return (
    <div>
      <div className="form-grid">
        <label>{p.homeType}<select value={type} onChange={(e) => setType(e.target.value)}><option value="house">{p.house}</option><option value="flat">{p.flat}</option><option value="shop">{p.shop}</option></select></label>
        <label>{p.facing}<select value={facing} onChange={(e) => setFacing(e.target.value)}>{dirs.filter(([k]) => k !== "C").map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        {Object.entries(p.rooms).map(([k, v]) => (
          <label key={k}>{v}
            <select value={rooms[k] ?? ""} onChange={(e) => setRooms((r) => { const n = { ...r }; if (e.target.value) n[k] = e.target.value; else delete n[k]; return n; })}>
              <option value="">{p.notSure}</option>
              {dirs.map(([d, dv]) => <option key={d} value={d}>{dv}</option>)}
            </select>
          </label>
        ))}
        <div><button type="button" className="btn solid" disabled={busy || Object.keys(rooms).length < 2} onClick={run}>{busy ? p.checking : p.checkVastu}</button> <span className="mono" style={{ fontSize: 12, color: "#c4211a" }}>{msg}</span></div>
      </div>
      {res && <div style={{ marginTop: 24 }}><CitedText text={res.text} sources={res.sources} lang={lang} /></div>}
    </div>
  );
}

export function SavedChats({ lang, initial }: { lang: Lang; initial: { id: string; title: string; updated_at: string }[] }) {
  const p = pt(lang);
  const [rows, setRows] = useState(initial);
  const del = async (id: string) => {
    const r = await post(`/api/shree/threads?id=${id}`, null, "DELETE");
    if (r.ok) setRows((x) => x.filter((y) => y.id !== id));
  };
  if (!rows.length) return <p className="muted">{p.noneYet} <Link href={`/${lang}/ask`}>{p.newChat} →</Link></p>;
  return (
    <ul className="chat-list">
      {rows.map((r) => (
        <li key={r.id}>
          <Link href={`/${lang}/ask?thread=${r.id}`}>{r.title}</Link>
          <span className="mono muted">{new Date(r.updated_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" })}</span>
          <button type="button" className="linkish" onClick={() => del(r.id)} aria-label={p.remove}>×</button>
        </li>
      ))}
    </ul>
  );
}
