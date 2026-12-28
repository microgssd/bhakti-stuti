"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { num, type Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";
import { MANTRAS } from "@/lib/practice";
import { post } from "@/lib/practice-client";
import { joinWords } from "@/lib/app-only";
export type JapaInit = { day: string; today: Record<number, number>; streak: number; lifetime: Record<number, number>; heat: Record<string, number> };

const BEADS = 108;
const istDay = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
const LOCAL = "bhakti-japa-local";

/**
 * Tap counter. Members: counts are saved in batches (every few seconds and when the page is hidden),
 * so 108 taps are one or two requests, not 108. Guests: kept on this device only.
 */
/** `member` here means "saved to the account" — true for every signed-in user (free or member). `plan` picks the note under the counter. */
export default function JapaCounter({ lang, member, init, plan = member ? "member" : "guest" }: { lang: Lang; member: boolean; init: JapaInit | null; plan?: "guest" | "free" | "member" }) {
  const p = pt(lang);
  const [mantra, setMantra] = useState(0);
  const [bead, setBead] = useState(0);
  const [today, setToday] = useState<Record<number, number>>(init?.today ?? {});
  const [lifetime, setLifetime] = useState<Record<number, number>>(init?.lifetime ?? {});
  const [status, setStatus] = useState<string>("");
  const pending = useRef<{ mantra: number; day: string; n: number } | null>(null);
  const sending = useRef(false);

  // Remember the last mantra; load the guest's local count.
  useEffect(() => {
    try {
      const m = Number(localStorage.getItem("bhakti-japa-mantra"));
      if (MANTRAS.some((x) => x.id === m)) setMantra(m);
      if (!member) {
        const saved = JSON.parse(localStorage.getItem(LOCAL) || "{}");
        if (saved.day === istDay()) setToday(saved.counts ?? {});
        setLifetime(saved.lifetime ?? {});
      }
    } catch {}
  }, [member]);

  const flush = useCallback(async () => {
    const batch = pending.current;
    if (!member || !batch || sending.current) return;
    sending.current = true;
    pending.current = null;
    const r = await post("/api/practice/japa", { mantra: batch.mantra, day: batch.day, add: batch.n });
    sending.current = false;
    if (r.ok) setStatus(p.japaSynced);
    else if (r.error === "slow_down") setStatus(p.slowDown);
    else {
      // keep it for the next try (merged with anything tapped meanwhile)
      const cur = pending.current as { mantra: number; day: string; n: number } | null;
      if (cur && cur.mantra === batch.mantra && cur.day === batch.day) cur.n = Math.min(5000, cur.n + batch.n);
      else if (!cur) pending.current = batch;
      setStatus(p.failed);
    }
  }, [member, p]);

  useEffect(() => {
    const id = setInterval(flush, 4000);
    const hide = () => { if (document.visibilityState === "hidden") flush(); };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", flush);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", hide); window.removeEventListener("pagehide", flush); flush(); };
  }, [flush]);

  const tap = useCallback(() => {
    const day = istDay();
    if (pending.current && (pending.current.mantra !== mantra || pending.current.day !== day || pending.current.n >= 5000)) flush();
    if (!pending.current) pending.current = { mantra, day, n: 0 };
    pending.current.n++;
    setBead((b) => {
      const nb = (b + 1) % BEADS;
      try { navigator.vibrate?.(nb === 0 ? [40, 60, 40] : 8); } catch {}
      return nb;
    });
    setToday((t) => {
      const next = { ...t, [mantra]: (t[mantra] ?? 0) + 1 };
      if (!member) try {
        const lt = JSON.parse(localStorage.getItem(LOCAL) || "{}").lifetime ?? {};
        lt[mantra] = (lt[mantra] ?? 0) + 1;
        localStorage.setItem(LOCAL, JSON.stringify({ day, counts: next, lifetime: lt }));
      } catch {}
      return next;
    });
    setLifetime((l) => ({ ...l, [mantra]: (l[mantra] ?? 0) + 1 }));
  }, [mantra, member, flush]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(el.tagName)) return;
      if (e.code === "Space" || e.key === "Enter") { e.preventDefault(); tap(); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [tap]);

  const choose = (m: number) => {
    flush();
    setMantra(m);
    setBead(0);
    try { localStorage.setItem("bhakti-japa-mantra", String(m)); } catch {}
  };

  const m = MANTRAS.find((x) => x.id === mantra)!;
  const total = (o: Record<number, number>) => Object.values(o).reduce((s, n) => s + n, 0);
  const life = total(lifetime);
  const n = (x: number) => num(x.toLocaleString("en-IN"), lang);
  const dots = Array.from({ length: BEADS }, (_, i) => {
    const a = (i / BEADS) * 2 * Math.PI - Math.PI / 2;
    return { x: 150 + 132 * Math.cos(a), y: 150 + 132 * Math.sin(a), on: i < bead };
  });

  return (
    <div className="japa">
      <label className="japa-mantra">
        <span className="label">{p.mantra}</span>
        <select value={mantra} onChange={(e) => choose(Number(e.target.value))}>
          {MANTRAS.map((x) => <option key={x.id} value={x.id}>{x.name[lang]}</option>)}
        </select>
      </label>

      <button type="button" className="japa-bead" onClick={tap} aria-label={`${m.name[lang]}: ${num(bead, lang)} / ${num(BEADS, lang)}`}>
        <svg viewBox="0 0 300 300" aria-hidden="true">
          {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={i === 0 ? 6 : 4.2} className={d.on ? "on" : i === 0 ? "meru" : ""} />)}
        </svg>
        <span className={`japa-center${m.text[lang].length > 40 ? " long" : ""}`}>
          {m.text[lang] && <span className="japa-text" lang={lang}>{m.text[lang]}</span>}
          <b>{num(bead, lang)}</b>
          <span className="mono">/ {num(BEADS, lang)}</span>
        </span>
      </button>

      <div className="japa-stats">
        <div><span className="label">{p.today}</span><b>{n(today[mantra] ?? 0)}</b><span className="mono muted">{n(total(today))} · {n(Math.floor(total(today) / 108))} {p.malas}</span></div>
        <div><span className="label">{p.streak}</span><b>{member ? n(init?.streak ?? 0) : "—"}</b><span className="mono muted">{p.days}</span></div>
        <div><span className="label">{p.lifetime}</span><b>{n(life)}</b><span className="mono muted">{n(Math.floor(life / 108))} {p.malas}</span></div>
      </div>
      <p className="mono muted" style={{ fontSize: 12, minHeight: 18 }}>{status}</p>
      <button type="button" className="btn small" onClick={() => setBead(0)}>{p.reset}</button>

      {member && init && <Heat heat={init.heat} todayKey={init.day} todayAdd={total(today) - total(init.today)} label={p.last12w} lang={lang} />}
      {plan !== "member" && (
        <div className="notice" style={{ marginTop: 18 }}>
          <p style={{ margin: "0 0 10px" }}>{plan === "guest" ? p.japaGuest : p.japaFree}</p>
          <Link className="btn solid" href={`/${lang}/membership`}>{joinWords(lang, p.join)} →</Link>
        </div>
      )}
    </div>
  );
}

/** 12-week grid, darker = more japa that day. */
function Heat({ heat, todayKey, todayAdd, label, lang }: { heat: Record<string, number>; todayKey: string; todayAdd: number; label: string; lang: Lang }) {
  const days: { k: string; n: number }[] = [];
  const end = Date.parse(todayKey + "T00:00:00Z");
  for (let i = 83; i >= 0; i--) {
    const k = new Date(end - i * 86400_000).toISOString().slice(0, 10);
    days.push({ k, n: (heat[k] ?? 0) + (k === todayKey ? todayAdd : 0) });
  }
  const lvl = (n: number) => (n === 0 ? 0 : n < 108 ? 1 : n < 540 ? 2 : n < 1080 ? 3 : 4);
  return (
    <div style={{ marginTop: 22 }}>
      <p className="label" style={{ margin: "0 0 8px" }}>{label}</p>
      <div className="heat">{days.map((d) => <span key={d.k} className={`l${lvl(d.n)}`} title={num(`${d.k}: ${d.n}`, lang)} />)}</div>
    </div>
  );
}
