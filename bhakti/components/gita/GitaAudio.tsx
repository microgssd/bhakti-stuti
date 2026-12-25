"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { num, type Lang } from "@/lib/i18n";
import Link from "next/link";
import { audioId, readAudioId, type AudioBook, type AudioShelves } from "@/lib/audio-books";
import { useBhajanPlayer } from "@/components/BhajanPlayer";
import { loadMe } from "@/components/AccountMenu";
import { SHOW } from "@/lib/switches";
const T = {
  en: { play: "Play shloka", pause: "Pause", gita: "Gita", chanakya: "Chanakya Niti", prev: "Previous shloka", next: "Next shloka", close: "Close player", sa: "Sanskrit", both: "Sanskrit + Hindi meaning", speed: "Speed", failed: "Could not play. Please try again.", ai: "Computer voice",
    note: "Every shloka is free to hear, as many times as you like. Members help us keep this seva running.", thanks: "Every shloka is free to hear, as many times as you like. Thank you for being a member.", join: "Become a member" },
  hi: { play: "श्लोक सुनें", pause: "रोकें", gita: "गीता", chanakya: "चाणक्य नीति", prev: "पिछला श्लोक", next: "अगला श्लोक", close: "प्लेयर बंद करें", sa: "केवल संस्कृत", both: "संस्कृत + हिंदी अर्थ", speed: "गति", failed: "चल नहीं पाया। फिर कोशिश करें।", ai: "कंप्यूटर आवाज़",
    note: "हर श्लोक निःशुल्क सुनें, जितनी बार चाहें। सदस्य इस सेवा को चलाए रखने में हमारी मदद करते हैं।", thanks: "हर श्लोक निःशुल्क सुनें, जितनी बार चाहें। सदस्य होने के लिए धन्यवाद।", join: "सदस्य बनें" },
  bn: { play: "শ্লোক শুনুন", pause: "থামান", gita: "গীতা", chanakya: "চাণক্য নীতি", prev: "আগের শ্লোক", next: "পরের শ্লোক", close: "প্লেয়ার বন্ধ করুন", sa: "শুধু সংস্কৃত", both: "সংস্কৃত + হিন্দি অর্থ", speed: "গতি", failed: "চালানো গেল না। আবার চেষ্টা করুন।", ai: "কম্পিউটার কণ্ঠ",
    note: "প্রতিটি শ্লোক বিনামূল্যে শুনুন, যতবার খুশি। সদস্যরা এই সেবা চালু রাখতে সাহায্য করেন।", thanks: "প্রতিটি শ্লোক বিনামূল্যে শুনুন, যতবার খুশি। সদস্য হওয়ার জন্য ধন্যবাদ।", join: "সদস্য হোন" },
};
/** An empty sound: starting it inside the tap lets iPhones play the recording that arrives a moment later. */
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
const SPEEDS = [1, 1.25, 0.8];
const MODE_KEY = "bhakti-gita-audio";

type Ctx = {
  ready: Record<AudioBook, boolean>; loading: boolean; need: () => void; current: string | null; playing: boolean;
  toggle: (ref: string, queue: string[]) => void;
};
const C = createContext<Ctx>({ ready: { gita: false, chanakya: false }, loading: false, need: () => {}, current: null, playing: false, toggle: () => {} });

/** Lives in the layout, so a shloka keeps playing while the visitor moves between pages. One shloka at a time. */
export default function GitaAudioProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const d = T[lang];
  const bhajan = useBhajanPlayer();
  const audio = useRef<HTMLAudioElement | null>(null);
  const asked = useRef(false);
  const endAt = useRef(0);
  const [man, setMan] = useState<AudioShelves | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const [queue, setQueue] = useState<string[]>([]);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [both, setBoth] = useState(lang === "hi");
  const [speed, setSpeed] = useState(1);
  const [err, setErr] = useState(false);
  const [loading, setLoading] = useState(false);
  const ticket = useRef(0);
  const files = useRef(new Map<string, Blob>());
  const url = useRef("");

  const need = useCallback(() => {
    if (asked.current) return;
    asked.current = true;
    fetch("/api/audio/books").then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) setMan(j); }).catch(() => { asked.current = false; });
  }, []);
  useEffect(() => {
    try { const m = localStorage.getItem(MODE_KEY); if (m) setBoth(m === "both"); } catch {}
    return () => audio.current?.pause();
  }, []);

  const load = useCallback(async (id: string) => {
    const { book, ref } = readAudioId(id);
    const shelf = man?.[book];
    if (!shelf) return;
    const t = ++ticket.current;
    const a = (audio.current ??= new Audio());
    a.pause();
    a.src = SILENCE;
    a.play().catch(() => {});
    setCurrent(id); setPos(0); setErr(false); setLoading(true); setPlaying(false);
    try {
      // The whole file (about 0.14 MB) is fetched first: iPhones refuse to stream from servers without range requests.
      let blob = files.current.get(id);
      if (!blob) {
        const r = await fetch(`${shelf.base}/${ref.replace(".", "/")}.mp3`);
        if (!r.ok || r.headers.get("content-type")?.startsWith("text/")) throw new Error(String(r.status));
        blob = new Blob([await r.arrayBuffer()], { type: "audio/mpeg" });
        if (files.current.size > 60) files.current.clear();
        files.current.set(id, blob);
      }
      if (t !== ticket.current) return;
      if (url.current) URL.revokeObjectURL(url.current);
      a.src = url.current = URL.createObjectURL(blob);
      a.playbackRate = speed;
      await a.play();
      if (t !== ticket.current) return;
      setLoading(false);
      // Only counts the play for the admin page; nothing waits for it.
      fetch("/api/audio/heard", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, source: "web" }), keepalive: true }).catch(() => {});
    } catch (e) {
      const n = (e as Error)?.name;
      if (t !== ticket.current || n === "AbortError") return;
      setLoading(false); setPlaying(false);
      if (n !== "NotAllowedError") setErr(true);
    }
  }, [speed, man]);

  const close = useCallback(() => {
    const a = audio.current;
    if (a) { a.pause(); a.removeAttribute("src"); a.load(); }
    ticket.current++;
    setCurrent(null); setPlaying(false); setLoading(false);
  }, []);
  const step = useCallback((by: number) => {
    const n = current ? queue[queue.indexOf(current) + by] : undefined;
    if (n) load(n);
  }, [current, queue, load]);

  const toggle = useCallback((ref: string, q: string[]) => {
    const a = audio.current;
    if (ref === current && loading) return;
    if (ref === current && a?.src && !err) { setQueue(q); if (a.paused) { if (endAt.current && a.currentTime >= endAt.current - 0.1) a.currentTime = 0; a.play().catch(() => setErr(true)); } else a.pause(); return; }
    bhajan.stop();
    setQueue(q);
    load(ref);
  }, [current, load, bhajan, loading, err]);

  // The bhajan player and this one never sound together.
  useEffect(() => { if (bhajan.current) close(); }, [bhajan.current, close]);

  const now = current ? readAudioId(current) : null;
  const times = now ? man?.[now.book]?.t[now.ref] : undefined;
  const title = now ? `${d[now.book]} ${num(now.ref, lang)}` : "";
  const end = times ? (both ? times[1] : times[0]) : 0;
  endAt.current = end;
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const real = () => a.src.startsWith("blob:");
    const stop = () => { if (real()) { a.pause(); setPlaying(false); } };
    const tick = () => {
      if (!real()) return;
      setPos(a.currentTime);
      if (end && !both && a.currentTime >= end - 0.05) stop();
    };
    const on = () => { if (real()) { setLoading(false); setPlaying(true); } }, off = () => setPlaying(false), bad = () => { if (real()) { setLoading(false); setErr(true); setPlaying(false); } };
    a.addEventListener("timeupdate", tick); a.addEventListener("ended", stop); a.addEventListener("playing", on); a.addEventListener("pause", off); a.addEventListener("error", bad);
    return () => { a.removeEventListener("timeupdate", tick); a.removeEventListener("ended", stop); a.removeEventListener("playing", on); a.removeEventListener("pause", off); a.removeEventListener("error", bad); };
  }, [current, both, end]);

  // Lock-screen and headset buttons.
  useEffect(() => {
    if (!current || !("mediaSession" in navigator)) return;
    const m = navigator.mediaSession;
    m.metadata = new MediaMetadata({ title, artist: "Bhakti Stuti", artwork: [{ src: "/og/logo-512.png", sizes: "512x512", type: "image/png" }] });
    m.setActionHandler("play", () => audio.current?.play());
    m.setActionHandler("pause", () => audio.current?.pause());
    m.setActionHandler("previoustrack", () => step(-1));
    m.setActionHandler("nexttrack", () => step(1));
  }, [current, step, title]);

  const changeMode = () => { const b = !both; setBoth(b); try { localStorage.setItem(MODE_KEY, b ? "both" : "sa"); } catch {} };
  const changeSpeed = () => { const s = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]; setSpeed(s); if (audio.current) audio.current.playbackRate = s; };
  const i = current ? queue.indexOf(current) : -1;
  const value = useMemo(() => ({ ready: { gita: Boolean(man?.gita), chanakya: Boolean(man?.chanakya) }, loading, need, current, playing, toggle }), [man, loading, need, current, playing, toggle]);
  return (
    <C.Provider value={value}>
      {children}
      {current && (
        <aside className="ga-bar" aria-label={title}>
          <div className="ga-line" aria-hidden="true"><i style={{ width: `${end ? Math.min(100, (pos / end) * 100) : 0}%` }} /></div>
          <div className="ga-info">
            <b>{title}</b>
            {err ? <span role="alert">{d.failed}</span> : <button type="button" className="ga-mode" onClick={changeMode} aria-pressed={both}>{both ? d.both : d.sa} <span aria-hidden="true">⇄</span></button>}
          </div>
          <div className="ga-ctl">
            <button type="button" onClick={() => step(-1)} disabled={i <= 0} aria-label={d.prev}><Ico k="prev" /></button>
            <button type="button" className="ga-main" onClick={() => toggle(current, queue)} aria-label={playing ? d.pause : d.play}>{loading ? <i className="ga-spin" /> : <Ico k={playing ? "pause" : "play"} />}</button>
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

/** Round play button on one shloka. It plays that shloka alone; `queue` is what the player's next button goes to. */
export function GitaPlay({ lang, vref, queue, wide = false, book = "gita", label, fallback = null }: { lang: Lang; vref: string; queue: string[]; wide?: boolean; book?: AudioBook; label?: string; /** Shown while there is no recording to play. */ fallback?: React.ReactNode }) {
  const { ready, need, current, playing, loading, toggle } = useContext(C);
  const btn = useRef<HTMLButtonElement>(null);
  const id = audioId(book, vref);
  const on = current === id;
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
  if (!ready[book]) return <>{fallback}</>;
  const live = on && playing;
  return (
    <button ref={btn} type="button" className={`${wide ? "ga-wide" : "ga-btn"}${on ? " on" : ""}`} onClick={() => toggle(id, queue.map((x) => audioId(book, x)))} aria-label={`${live ? T[lang].pause : T[lang].play} ${num(vref, lang)}`}>
      {on && loading ? <i className="ga-spin" /> : <Ico k={live ? "pause" : "play"} />}{wide && <span>{live ? T[lang].pause : label ?? T[lang].play}</span>}
    </button>
  );
}

/** Listening is free and without limit; a word about membership. Shown wherever there is a play button. */
export function GitaAudioNote({ lang, book = "gita" }: { lang: Lang; book?: AudioBook }) {
  const { ready, need } = useContext(C);
  const [me, setMe] = useState(false);
  useEffect(need, [need]);
  useEffect(() => { loadMe().then((m) => setMe(Boolean(m?.member))).catch(() => {}); }, []);
  if (!ready[book]) return null;
  const d = T[lang], member = me;
  return (
    <aside className="ga-note">
      <p>{member ? d.thanks : SHOW.membership ? d.note : d.note.split(/(?<=[.।])\s/)[0]}</p>
      <div>
        {!member && SHOW.membership && <Link href={`/${lang}/membership`} className="ga-wide">{d.join}</Link>}
        <span className="ga-ai">{d.ai}</span>
      </div>
    </aside>
  );
}
