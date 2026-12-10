"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Step = { title: string; body: string; main?: string; sub?: string };
type T = { stepOf: string; prev: string; nextStep: string; done: string; listen: string; stop: string; exit: string; awake: string };

/** Members: full-screen, one step at a time, with Listen (browser speech) and a screen wake lock. */
export default function PujaMode({ title, steps, t, voice, back }: { title: string; steps: Step[]; t: T; voice: string; back: string }) {
  const [i, setI] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [awake, setAwake] = useState(false);
  const lock = useRef<{ release: () => Promise<void> } | null>(null);
  const s = steps[i];
  const last = i === steps.length - 1;

  useEffect(() => {
    const nav = navigator as Navigator & { wakeLock?: { request: (k: "screen") => Promise<{ release: () => Promise<void> }> } };
    const get = () => nav.wakeLock?.request("screen").then((l) => { lock.current = l; setAwake(true); }).catch(() => setAwake(false));
    get();
    const vis = () => { if (document.visibilityState === "visible") get(); };
    document.addEventListener("visibilitychange", vis);
    return () => { document.removeEventListener("visibilitychange", vis); lock.current?.release().catch(() => {}); window.speechSynthesis?.cancel(); };
  }, []);

  useEffect(() => { window.speechSynthesis?.cancel(); setSpeaking(false); window.scrollTo({ top: 0 }); }, [i]);

  function speak() {
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (speaking) { synth.cancel(); setSpeaking(false); return; }
    const u = new SpeechSynthesisUtterance(`${s.title}. ${s.body}${s.main ? ". " + s.main : ""}`);
    u.lang = voice; u.rate = 0.9;
    const v = synth.getVoices().find((x) => x.lang === voice) ?? synth.getVoices().find((x) => x.lang.startsWith(voice.slice(0, 2)));
    if (v) u.voice = v;
    u.onend = () => setSpeaking(false);
    synth.speak(u); setSpeaking(true);
  }

  return (
    <div className="puja-mode">
      <div className="pm-top">
        <Link href={back} className="pm-exit">← {t.exit}</Link>
        {awake && <span className="pm-awake">☀ {t.awake}</span>}
      </div>
      <p className="pm-title">{title}</p>
      <div className="pm-progress" aria-hidden><span style={{ width: `${((i + 1) / steps.length) * 100}%` }} /></div>
      <p className="pm-count">{t.stepOf.replace("{n}", String(i + 1)).replace("{t}", String(steps.length))}</p>
      <h1 className="pm-step">{s.title}</h1>
      <p className="pm-body">{s.body}</p>
      {s.main && (
        <div className="mantra big">
          <span className="m-main">{s.main}</span>
          {s.sub && <span className="m-sub">{s.sub}</span>}
        </div>
      )}
      <div className="pm-nav">
        <button className="btn" type="button" disabled={i === 0} onClick={() => setI(i - 1)}>← {t.prev}</button>
        <button className="btn" type="button" onClick={speak}>{speaking ? `■ ${t.stop}` : `🔊 ${t.listen}`}</button>
        {last ? <Link className="btn solid" href={back}>{t.done}</Link> : <button className="btn solid" type="button" onClick={() => setI(i + 1)}>{t.nextStep} →</button>}
      </div>
    </div>
  );
}
