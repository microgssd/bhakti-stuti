"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { num } from "@/lib/i18n";
import { fillK, kt } from "@/lib/i18n-katha";
import { joinWords } from "@/lib/app-only";
type Page = { text: string; img: string };
const VOICE_LANG: Record<Lang, string[]> = { en: ["en-IN", "en-GB", "en"], hi: ["hi-IN", "hi"], bn: ["bn-IN", "bn-BD", "bn"] };

/**
 * One page at a time, picture-book style. All pages are in the HTML (good for search engines and
 * for printing); until this script runs they simply show one after another.
 * Members also get read-aloud (the device's own voice) and a printable storybook.
 */
export default function StoryReader({ lang, title, pages, lesson }: { lang: Lang; title: string; pages: Page[]; lesson: string }) {
  const d = kt(lang);
  const [ready, setReady] = useState(false);
  const [i, setI] = useState(0);
  const [all, setAll] = useState(false);
  const [big, setBig] = useState(false);
  const [member, setMember] = useState<boolean | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [note, setNote] = useState("");
  const top = useRef<HTMLDivElement>(null);
  const speakingRef = useRef(false);
  const last = pages.length - 1;

  useEffect(() => {
    setReady(true);
    try { setBig(localStorage.getItem("katha-big") === "1"); } catch { /* storage may be blocked */ }
    fetch("/api/me").then((r) => r.json()).then((j) => setMember(Boolean(j?.member))).catch(() => setMember(false));
    return () => { try { window.speechSynthesis?.cancel(); } catch { /* ignore */ } };
  }, []);
  useEffect(() => {
    document.body.classList.toggle("kr-print-ok", Boolean(member));
    return () => document.body.classList.remove("kr-print-ok");
  }, [member]);

  const go = (n: number) => {
    setI(Math.max(0, Math.min(last, n)));
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const stop = useCallback(() => {
    speakingRef.current = false;
    setSpeaking(false);
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }, []);

  const speakFrom = useCallback((n: number) => {
    const synth = window.speechSynthesis;
    if (!synth) { setNote(d.noVoice); return; }
    const voices = synth.getVoices();
    const voice = VOICE_LANG[lang].map((code) => voices.find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(code.toLowerCase()))).find(Boolean);
    if (!voice && lang !== "en") { setNote(d.noVoice); return; }
    const say = (k: number) => {
      if (!speakingRef.current || k > last) { stop(); return; }
      setI(k);
      const u = new SpeechSynthesisUtterance(pages[k].text.replace(/["“”]/g, ""));
      if (voice) u.voice = voice;
      u.lang = voice?.lang ?? VOICE_LANG[lang][0];
      u.rate = 0.9;
      u.onend = () => say(k + 1);
      u.onerror = () => stop();
      synth.speak(u);
    };
    synth.cancel();
    speakingRef.current = true;
    setSpeaking(true);
    setNote("");
    say(n);
  }, [d.noVoice, lang, last, pages, stop]);

  const readAloud = () => {
    if (!member) { setNote(d.memberLine); return; }
    if (speaking) { stop(); return; }
    // Voices load asynchronously on some browsers.
    if (window.speechSynthesis && window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = () => { window.speechSynthesis.onvoiceschanged = null; speakFrom(i); };
      setTimeout(() => { if (!speakingRef.current) speakFrom(i); }, 600);
      return;
    }
    speakFrom(i);
  };

  const print = () => {
    if (!member) { setNote(d.memberLine); return; }
    window.print();
  };

  const toggleBig = () => {
    setBig((b) => { try { localStorage.setItem("katha-big", b ? "0" : "1"); } catch { /* ignore */ } return !b; });
  };

  const showAll = all || !ready;
  return (
    <div ref={top} className={`kr${big ? " big" : ""}${showAll ? " all" : ""}`}>
      <div className="kr-controls" role="toolbar" aria-label={title}>
        <button type="button" className="btn small" onClick={toggleBig} aria-pressed={big}>{big ? "A− " + d.smaller : "A+ " + d.bigger}</button>
        <button type="button" className="btn small" onClick={() => { stop(); setAll((a) => !a); }}>{all ? d.onePage : d.allPages}</button>
        <button type="button" className={`btn small${speaking ? " solid" : ""}`} onClick={readAloud} aria-pressed={speaking}>
          {speaking ? "■ " + d.stop : "▶ " + d.readAloud}{member === false && <span className="kr-star"> ★</span>}
        </button>
        <button type="button" className="btn small" onClick={print}>⎙ {d.print}{member === false && <span className="kr-star"> ★</span>}</button>
      </div>
      {note && (
        <div className="kr-note" role="status">
          {note}{" "}
          {note === d.memberLine && <Link href={`/${lang}/membership`}>{joinWords(lang, d.join)} →</Link>}
        </div>
      )}

      <div className="kr-pages">
        {pages.map((p, k) => (
          <section key={k} className={`kr-page${k === i ? " on" : ""}`} aria-hidden={!showAll && k !== i} aria-label={fillK(d.page, { n: num(k + 1, lang), t: num(pages.length, lang) })}>
            {p.img && (
              <figure className="kr-pic">
                <img src={p.img} alt="" width={1200} height={700} loading={k < 2 ? "eager" : "lazy"} />
              </figure>
            )}
            <div className="kr-text" lang={lang}>
              {p.text.split(/\n\s*\n/).map((para, j) => <p key={j}>{para}</p>)}
            </div>
            {k === last && (
              <div className="kr-lesson">
                <b>{d.teaches}</b>
                <p>{lesson}</p>
                <span className="kr-end">— {d.theEnd} —</span>
              </div>
            )}
          </section>
        ))}
      </div>

      {!showAll && (
        <nav className="kr-nav" aria-label={title}>
          <button type="button" className="btn" onClick={() => { stop(); go(i - 1); }} disabled={i === 0}>← {d.prev}</button>
          <span className="mono">{fillK(d.page, { n: num(i + 1, lang), t: num(pages.length, lang) })}</span>
          <button type="button" className="btn solid" onClick={() => { stop(); go(i + 1); }} disabled={i === last}>{d.next} →</button>
        </nav>
      )}
      {!showAll && (
        <div className="kr-dots" aria-hidden="true">
          {pages.map((_, k) => <button key={k} type="button" tabIndex={-1} className={k === i ? "cur" : k < i ? "done" : ""} onClick={() => { stop(); go(k); }} />)}
        </div>
      )}
    </div>
  );
}
