"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { num, type Lang } from "@/lib/i18n";
import Link from "next/link";
import { FREE_LISTENS, MEMBER_LISTENS, type GitaAudioManifest } from "@/lib/gita-audio";
import { useBhajanPlayer } from "@/components/BhajanPlayer";
import { loadMe } from "@/components/AccountMenu";

const T = {
  en: { play: "Play shloka", pause: "Pause", gita: "Gita", prev: "Previous shloka", next: "Next shloka", close: "Close player", sa: "Sanskrit", both: "Sanskrit + Hindi meaning", speed: "Speed", failed: "Could not play. Check your connection.", ai: "Computer voice",
    note: `Free: ${FREE_LISTENS} shlokas a day. Members: ${MEMBER_LISTENS} a day. Every play costs us money to run, so please become a member and help keep it going.`,
    thanks: `Thank you for being a member. You can listen to ${MEMBER_LISTENS} shlokas a day.`, join: "Become a member", heard: (u: number, l: number) => `${u} of ${l} heard today`,
    doneT: "Today’s shlokas are complete", done: `You have heard your ${FREE_LISTENS} free shlokas for today. Every recording costs us money to keep online. Please become a member to hear ${MEMBER_LISTENS} a day and help keep this seva running.`,
    doneM: `You have heard ${MEMBER_LISTENS} shlokas today. Thank you for listening. New ones open after midnight, India time.`, later: "Not now", again: "You can still replay the shlokas you heard today." },
  hi: { play: "श्लोक सुनें", pause: "रोकें", gita: "गीता", prev: "पिछला श्लोक", next: "अगला श्लोक", close: "प्लेयर बंद करें", sa: "केवल संस्कृत", both: "संस्कृत + हिंदी अर्थ", speed: "गति", failed: "चल नहीं पाया। इंटरनेट देखें।", ai: "कंप्यूटर आवाज़",
    note: `निःशुल्क: प्रतिदिन ${num(FREE_LISTENS, "hi")} श्लोक। सदस्य: प्रतिदिन ${num(MEMBER_LISTENS, "hi")}। हर बार सुनाने में हमारा खर्च होता है, इसलिए कृपया सदस्य बनें और इसे चलाए रखने में साथ दें।`,
    thanks: `सदस्य होने के लिए धन्यवाद। आप प्रतिदिन ${num(MEMBER_LISTENS, "hi")} श्लोक सुन सकते हैं।`, join: "सदस्य बनें", heard: (u: number, l: number) => `आज ${num(l, "hi")} में से ${num(u, "hi")} सुने`,
    doneT: "आज के श्लोक पूरे हुए", done: `आपने आज के ${num(FREE_LISTENS, "hi")} निःशुल्क श्लोक सुन लिए। हर रिकॉर्डिंग को ऑनलाइन रखने में हमारा खर्च होता है। कृपया सदस्य बनें: प्रतिदिन ${num(MEMBER_LISTENS, "hi")} श्लोक सुनें और इस सेवा को चलाए रखें।`,
    doneM: `आपने आज ${num(MEMBER_LISTENS, "hi")} श्लोक सुने। सुनने के लिए धन्यवाद। नए श्लोक भारतीय समय से आधी रात के बाद खुलेंगे।`, later: "अभी नहीं", again: "आज सुने हुए श्लोक आप फिर से सुन सकते हैं।" },
  bn: { play: "শ্লোক শুনুন", pause: "থামান", gita: "গীতা", prev: "আগের শ্লোক", next: "পরের শ্লোক", close: "প্লেয়ার বন্ধ করুন", sa: "শুধু সংস্কৃত", both: "সংস্কৃত + হিন্দি অর্থ", speed: "গতি", failed: "চালানো গেল না। ইন্টারনেট দেখুন।", ai: "কম্পিউটার কণ্ঠ",
    note: `বিনামূল্যে: দিনে ${num(FREE_LISTENS, "bn")}টি শ্লোক। সদস্য: দিনে ${num(MEMBER_LISTENS, "bn")}টি। প্রতিবার শোনাতে আমাদের খরচ হয়, তাই অনুগ্রহ করে সদস্য হোন এবং এটি চালু রাখতে পাশে থাকুন।`,
    thanks: `সদস্য হওয়ার জন্য ধন্যবাদ। আপনি দিনে ${num(MEMBER_LISTENS, "bn")}টি শ্লোক শুনতে পারবেন।`, join: "সদস্য হোন", heard: (u: number, l: number) => `আজ ${num(l, "bn")}টির মধ্যে ${num(u, "bn")}টি শোনা`,
    doneT: "আজকের শ্লোক শেষ", done: `আপনি আজকের ${num(FREE_LISTENS, "bn")}টি বিনামূল্যের শ্লোক শুনেছেন। প্রতিটি রেকর্ডিং অনলাইনে রাখতে আমাদের খরচ হয়। অনুগ্রহ করে সদস্য হোন: দিনে ${num(MEMBER_LISTENS, "bn")}টি শুনুন এবং এই সেবা চালু রাখুন।`,
    doneM: `আপনি আজ ${num(MEMBER_LISTENS, "bn")}টি শ্লোক শুনেছেন। শোনার জন্য ধন্যবাদ। ভারতীয় সময় মধ্যরাতের পরে আবার শুনতে পারবেন।`, later: "এখন নয়", again: "আজ শোনা শ্লোকগুলি আবার শুনতে পারেন।" },
};
/** A few silent samples: started inside the tap, so phones let the recording play once its link arrives. */
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
type Quota = { used: number; limit: number; member: boolean };
const SPEEDS = [1, 1.25, 0.8];
const MODE_KEY = "bhakti-gita-audio";

type Ctx = {
  ready: boolean; quota: Quota | null; loading: boolean; need: () => void; current: string | null; playing: boolean;
  toggle: (ref: string, queue: string[]) => void;
};
const C = createContext<Ctx>({ ready: false, quota: null, loading: false, need: () => {}, current: null, playing: false, toggle: () => {} });

/** Lives in the layout, so a shloka keeps playing while the visitor moves between pages. One shloka at a time. */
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
  const [quota, setQuota] = useState<Quota | null>(null);
  const [full, setFull] = useState(false);
  const [loading, setLoading] = useState(false);
  const ticket = useRef(0);

  const need = useCallback(() => {
    if (asked.current) return;
    asked.current = true;
    fetch("/api/audio/gita").then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.t) setMan(j); }).catch(() => { asked.current = false; });
  }, []);
  useEffect(() => {
    try { const m = localStorage.getItem(MODE_KEY); if (m) setBoth(m === "both"); } catch {}
    return () => audio.current?.pause();
  }, []);

  const load = useCallback(async (ref: string) => {
    const t = ++ticket.current;
    const a = (audio.current ??= new Audio());
    a.src = SILENCE;
    a.play().catch(() => {});
    setCurrent(ref); setPos(0); setErr(false); setLoading(true); setPlaying(false);
    try {
      const r = await fetch("/api/audio/listen", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref, source: "web" }) });
      const j = await r.json().catch(() => ({}));
      if (t !== ticket.current) return;
      if (typeof j.limit === "number" && typeof j.used === "number") setQuota({ used: j.used, limit: j.limit, member: Boolean(j.member) });
      if (r.status === 429 && j.error === "limit") { a.pause(); a.removeAttribute("src"); setCurrent(null); setLoading(false); setFull(true); return; }
      if (!r.ok || !j.url) throw new Error("audio");
      a.src = j.url;
      a.playbackRate = speed;
      setLoading(false);
      await a.play();
    } catch (e) {
      const n = (e as Error)?.name;
      if (t !== ticket.current || n === "AbortError") return;
      setLoading(false); setPlaying(false);
      if (n !== "NotAllowedError") setErr(true);
    }
  }, [speed]);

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

  const times = current ? man?.t[current] : undefined;
  const end = times ? (both ? times[1] : times[0]) : 0;
  endAt.current = end;
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const real = () => a.src !== SILENCE;
    const stop = () => { if (real()) { a.pause(); setPlaying(false); } };
    const tick = () => {
      if (!real()) return;
      setPos(a.currentTime);
      if (end && !both && a.currentTime >= end - 0.05) stop();
    };
    const on = () => { if (real()) setPlaying(true); }, off = () => setPlaying(false), bad = () => { if (a.getAttribute("src") && real()) { setErr(true); setPlaying(false); } };
    a.addEventListener("timeupdate", tick); a.addEventListener("ended", stop); a.addEventListener("playing", on); a.addEventListener("pause", off); a.addEventListener("error", bad);
    return () => { a.removeEventListener("timeupdate", tick); a.removeEventListener("ended", stop); a.removeEventListener("playing", on); a.removeEventListener("pause", off); a.removeEventListener("error", bad); };
  }, [current, both, end]);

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
  const value = useMemo(() => ({ ready: Boolean(man), quota, loading, need, current, playing, toggle }), [man, quota, loading, need, current, playing, toggle]);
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
            <button type="button" className="ga-main" onClick={() => toggle(current, queue)} aria-label={playing ? d.pause : d.play}>{loading ? <i className="ga-spin" /> : <Ico k={playing ? "pause" : "play"} />}</button>
            <button type="button" onClick={() => step(1)} disabled={i < 0 || i >= queue.length - 1} aria-label={d.next}><Ico k="next" /></button>
            <button type="button" className="ga-speed" onClick={changeSpeed} aria-label={`${d.speed} ${speed}×`}>{speed}×</button>
            <button type="button" onClick={close} aria-label={d.close}><Ico k="close" /></button>
          </div>
        </aside>
      )}
      {full && <Full lang={lang} member={Boolean(quota?.member)} onClose={() => setFull(false)} />}
    </C.Provider>
  );
}

function Ico({ k }: { k: "play" | "pause" | "prev" | "next" | "close" }) {
  const p = { play: "M8 5v14l11-7z", pause: "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z", prev: "M6 5h2.4v14H6zM20 5v14L9.5 12z", next: "M15.6 5H18v14h-2.4zM4 5v14l10.5-7z", close: "M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4L12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z" }[k];
  return <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d={p} /></svg>;
}

/** Round play button on one shloka. It plays that shloka alone; `queue` is what the player's next button goes to. */
export function GitaPlay({ lang, vref, queue, wide = false }: { lang: Lang; vref: string; queue: string[]; wide?: boolean }) {
  const { ready, need, current, playing, loading, toggle } = useContext(C);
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
      {on && loading ? <i className="ga-spin" /> : <Ico k={live ? "pause" : "play"} />}{wide && <span>{live ? T[lang].pause : T[lang].play}</span>}
    </button>
  );
}

/** How many shlokas a day, and why we ask people to become members. Shown wherever there is a play button. */
export function GitaAudioNote({ lang }: { lang: Lang }) {
  const { ready, quota, need } = useContext(C);
  const [me, setMe] = useState(false);
  useEffect(need, [need]);
  useEffect(() => { loadMe().then((m) => setMe(Boolean(m?.member))).catch(() => {}); }, []);
  if (!ready) return null;
  const d = T[lang], member = quota?.member ?? me;
  return (
    <aside className="ga-note">
      <p>{member ? d.thanks : d.note}</p>
      <div>
        {!member && <Link href={`/${lang}/membership`} className="ga-wide">{d.join}</Link>}
        {quota && <b aria-live="polite">{d.heard(quota.used, quota.limit)}</b>}
        <span className="ga-ai">{d.ai}</span>
      </div>
    </aside>
  );
}

/** Today's shlokas are used up. */
function Full({ lang, member, onClose }: { lang: Lang; member: boolean; onClose: () => void }) {
  const d = T[lang];
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const b = box.current; if (b && !b.open) b.showModal(); }, []);
  return (
    <dialog ref={box} className="ga-full" onClose={onClose} onClick={(e) => { if (e.target === box.current) box.current?.close(); }}>
      <div>
        <svg viewBox="0 0 58 54" width="74" height="69" aria-hidden="true"><path d="M29 4C35 13 38 18 35 25C33 30 25 30 23 25C20 18 24 13 29 4Z" fill="#ff9a2e" /><path d="M29 13C32 18 33 21 31.5 25C30.5 27 27.5 27 26.5 25C25 21 26.5 18 29 13Z" fill="#fff0b8" /><path d="M7 32C12 53 46 53 51 32C40 37 18 37 7 32Z" fill="#c6652e" /><ellipse cx="29" cy="32" rx="22" ry="4.5" fill="#8b3e1a" stroke="#f0b665" strokeWidth="1.5" /></svg>
        <h2>{d.doneT}</h2>
        <p>{member ? d.doneM : d.done}</p>
        <p className="ga-again">{d.again}</p>
        {!member && <Link href={`/${lang}/membership`} className="ga-wide" onClick={() => box.current?.close()}>{d.join}</Link>}
        <button type="button" onClick={() => box.current?.close()}>{d.later}</button>
      </div>
    </dialog>
  );
}
