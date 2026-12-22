"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { num, type Lang } from "@/lib/i18n";
import { gitaAudioUrl, gitaManifestUrl, type GitaAudioManifest } from "@/lib/gita-audio";
import { useBhajanPlayer } from "@/components/BhajanPlayer";

const T = {
  en: { play: "Play shloka", pause: "Pause", chapter: "Listen to the chapter", gita: "Gita", prev: "Previous shloka", next: "Next shloka", close: "Close player", sa: "Sanskrit", both: "Sanskrit + Hindi meaning", speed: "Speed", failed: "Could not play. Check your connection.", ai: "Computer voice" },
  hi: { play: "श्लोक सुनें", pause: "रोकें", chapter: "पूरा अध्याय सुनें", gita: "गीता", prev: "पिछला श्लोक", next: "अगला श्लोक", close: "प्लेयर बंद करें", sa: "केवल संस्कृत", both: "संस्कृत + हिंदी अर्थ", speed: "गति", failed: "चल नहीं पाया। इंटरनेट देखें।", ai: "कंप्यूटर आवाज़" },
  bn: { play: "শ্লোক শুনুন", pause: "থামান", chapter: "পুরো অধ্যায় শুনুন", gita: "গীতা", prev: "আগের শ্লোক", next: "পরের শ্লোক", close: "প্লেয়ার বন্ধ করুন", sa: "শুধু সংস্কৃত", both: "সংস্কৃত + হিন্দি অর্থ", speed: "গতি", failed: "চালানো গেল না। ইন্টারনেট দেখুন।", ai: "কম্পিউটার কণ্ঠ" },
} as const;
const SPEEDS = [1, 1.25, 0.8];
const MODE_KEY = "bhakti-gita-audio";

type Ctx = {
  ready: boolean; need: () => void; current: string | null; playing: boolean;
  toggle: (ref: string, queue: string[]) => void;
};
const C = createContext<Ctx>({ ready: false, need: () => {}, current: null, playing: false, toggle: () => {} });

/** Lives in the layout, so a chapter keeps playing while the visitor moves between pages. */
export default function GitaAudioProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const d = T[lang];
  const bhajan = useBhajanPlayer();
  const audio = useRef<HTMLAudioElement | null>(null);
  const asked = useRef(false);
  const endAt = useRef(0);
  const [man, setMan] = useState<GitaAudioManifest | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const [queue, setQueue] = useState<string[]>([]);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [both, setBoth] = useState(lang === "hi");
  const [speed, setSpeed] = useState(1);
  const [err, setErr] = useState(false);

  const need = useCallback(() => {
    if (asked.current) return;
    asked.current = true;
    fetch(gitaManifestUrl()).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.t) setMan(j); }).catch(() => { asked.current = false; });
  }, []);
  useEffect(() => {
    try { const m = localStorage.getItem(MODE_KEY); if (m) setBoth(m === "both"); } catch {}
    return () => audio.current?.pause();
  }, []);

  const load = useCallback((ref: string) => {
    const a = (audio.current ??= new Audio());
    a.src = gitaAudioUrl(ref);
    a.playbackRate = speed;
    setCurrent(ref); setPos(0); setErr(false);
    a.play().catch((e) => { if (e?.name !== "AbortError") { setPlaying(false); if (e?.name !== "NotAllowedError") setErr(true); } });
  }, [speed]);

  const close = useCallback(() => {
    const a = audio.current;
    if (a) { a.pause(); a.removeAttribute("src"); a.load(); }
    setCurrent(null); setPlaying(false);
  }, []);
  const step = useCallback((by: number) => {
    const n = current ? queue[queue.indexOf(current) + by] : undefined;
    if (n) load(n); else if (by > 0) { audio.current?.pause(); setPlaying(false); }
  }, [current, queue, load]);

  const toggle = useCallback((ref: string, q: string[]) => {
    const a = audio.current;
    if (ref === current && a?.src) { setQueue(q); if (a.paused) { if (endAt.current && a.currentTime >= endAt.current - 0.1) a.currentTime = 0; a.play().catch(() => setErr(true)); } else a.pause(); return; }
    bhajan.stop();
    setQueue(q);
    load(ref);
  }, [current, load, bhajan]);

  // The bhajan player and this one never sound together.
  useEffect(() => { if (bhajan.current) close(); }, [bhajan.current, close]);

  const times = current ? man?.t[current] : undefined;
  const end = times ? (both ? times[1] : times[0]) : 0;
  endAt.current = end;
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    let moved = false, warmed = false;
    const next = () => { if (!moved) { moved = true; step(1); } };
    const tick = () => {
      setPos(a.currentTime);
      if (end && !both && a.currentTime >= end - 0.05) next();
      if (!warmed && end && end - a.currentTime < 4) {
        warmed = true;
        const n = current ? queue[queue.indexOf(current) + 1] : undefined;
        if (n) { const p = new Audio(); p.preload = "auto"; p.src = gitaAudioUrl(n); }
      }
    };
    const on = () => { setPlaying(true); moved = false; }, off = () => setPlaying(false), bad = () => { if (a.getAttribute("src")) { setErr(true); setPlaying(false); } };
    a.addEventListener("timeupdate", tick); a.addEventListener("ended", next); a.addEventListener("playing", on); a.addEventListener("pause", off); a.addEventListener("error", bad);
    return () => { a.removeEventListener("timeupdate", tick); a.removeEventListener("ended", next); a.removeEventListener("playing", on); a.removeEventListener("pause", off); a.removeEventListener("error", bad); };
  }, [current, both, end, step, queue]);

  // Lock-screen and headset buttons.
  useEffect(() => {
    if (!current || !("mediaSession" in navigator)) return;
    const m = navigator.mediaSession;
    m.metadata = new MediaMetadata({ title: `${d.gita} ${num(current, lang)}`, artist: "Bhakti Stuti", artwork: [{ src: "/og/logo-512.png", sizes: "512x512", type: "image/png" }] });
    m.setActionHandler("play", () => audio.current?.play());
    m.setActionHandler("pause", () => audio.current?.pause());
    m.setActionHandler("previoustrack", () => step(-1));
    m.setActionHandler("nexttrack", () => step(1));
  }, [current, step, d.gita, lang]);

  const changeMode = () => { const b = !both; setBoth(b); try { localStorage.setItem(MODE_KEY, b ? "both" : "sa"); } catch {} };
  const changeSpeed = () => { const s = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; setSpeed(s); if (audio.current) audio.current.playbackRate = s; };
  const i = current ? queue.indexOf(current) : -1;
  const value = useMemo(() => ({ ready: Boolean(man), need, current, playing, toggle }), [man, need, current, playing, toggle]);
  return (
    <C.Provider value={value}>
      {children}
      {current && (
        <aside className="ga-bar" aria-label={`${d.gita} ${num(current, lang)}`}>
          <div className="ga-line" aria-hidden="true"><i style={{ width: `${end ? Math.min(100, (pos / end) * 100) : 0}%` }} /></div>
          <div className="ga-info">
            <b>{d.gita} {num(current, lang)}</b>
            {err ? <span role="alert">{d.failed}</span> : <button type="button" className="ga-mode" onClick={changeMode} aria-pressed={both}>{both ? d.both : d.sa} <span aria-hidden="true">⇄</span></button>}
          </div>
          <div className="ga-ctl">
            <button type="button" onClick={() => step(-1)} disabled={i <= 0} aria-label={d.prev}><Ico k="prev" /></button>
            <button type="button" className="ga-main" onClick={() => toggle(current, queue)} aria-label={playing ? d.pause : d.play}><Ico k={playing ? "pause" : "play"} /></button>
            <button type="button" onClick={() => step(1)} disabled={i < 0 || i >= queue.length - 1} aria-label={d.next}><Ico k="next" /></button>
            <button type="button" className="ga-speed" onClick={changeSpeed} aria-label={`${d.speed} ${speed}×`}>{speed}×</button>
            <button type="button" onClick={close} aria-label={d.close}><Ico k="close" /></button>
          </div>
        </aside>
      )}
    </C.Provider>
  );
}

function Ico({ k }: { k: "play" | "pause" | "prev" | "next" | "close" }) {
  const p = { play: "M8 5v14l11-7z", pause: "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z", prev: "M6 5h2.4v14H6zM20 5v14L9.5 12z", next: "M15.6 5H18v14h-2.4zM4 5v14l10.5-7z", close: "M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4L12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z" }[k];
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d={p} /></svg>;
}

/** Round play button on one shloka; playing runs on through `queue`. */
export function GitaPlay({ lang, vref, queue, wide = false }: { lang: Lang; vref: string; queue: string[]; wide?: boolean }) {
  const { ready, need, current, playing, toggle } = useContext(C);
  const btn = useRef<HTMLButtonElement>(null);
  const on = current === vref;
  useEffect(need, [need]);
  // Follow along: bring the shloka being played into view when the player moves on to it.
  const was = useRef(false);
  useEffect(() => {
    if (on && !was.current && !wide && playing && btn.current) {
      const r = btn.current.getBoundingClientRect();
      if (r.top < 90 || r.bottom > innerHeight - 170) btn.current.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    was.current = on;
  }, [on, playing, wide]);
  if (!ready) return null;
  const live = on && playing;
  return (
    <button ref={btn} type="button" className={`${wide ? "ga-wide" : "ga-btn"}${on ? " on" : ""}`} onClick={() => toggle(vref, queue)} aria-label={`${live ? T[lang].pause : T[lang].play} ${num(vref, lang)}`}>
      <Ico k={live ? "pause" : "play"} />{wide && <span>{live ? T[lang].pause : T[lang].play}</span>}
    </button>
  );
}

/** "Listen to the chapter" at the top of a chapter. */
export function GitaPlayChapter({ lang, queue }: { lang: Lang; queue: string[] }) {
  const { ready, need, current, playing, toggle } = useContext(C);
  useEffect(need, [need]);
  if (!ready) return null;
  const here = current !== null && queue.includes(current);
  const live = here && playing;
  return (
    <div className="ga-top">
      <button type="button" className="ga-wide" onClick={() => toggle(here ? current : queue[0], queue)}>
        <Ico k={live ? "pause" : "play"} /><span>{live ? T[lang].pause : T[lang].chapter}</span>
      </button>
      <span className="ga-ai">{T[lang].ai}</span>
    </div>
  );
}
