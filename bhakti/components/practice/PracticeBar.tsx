"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { pt } from "@/lib/i18n-practice";
import { loadMe } from "@/components/AccountMenu";
import { post } from "@/lib/practice-client";

type Props = {
  lang: Lang;
  /** Item to mark as read (a chapter or section), e.g. "gita:ch2", "manas:sundara:12". */
  read?: string;
  /** Item to bookmark and keep a note on, e.g. "gita:2.47". */
  save?: string;
  /** CSS selector of the text to read aloud, and its language. */
  listen?: { selector: string; voice: "hi-IN" | "bn-IN" | "en-IN" };
};

/**
 * Members' tools on a reading page: mark read, bookmark, private note, listen.
 * Uses the page's single /api/me lookup; only members trigger one more request (their marks for this page).
 */
export default function PracticeBar({ lang, read, save, listen }: Props) {
  const p = pt(lang);
  const [member, setMember] = useState<boolean | null>(null);
  const [state, setState] = useState<{ read?: boolean; saved?: boolean; note: string }>({ note: "" });
  const [noteOpen, setNoteOpen] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    let live = true;
    loadMe().then(async (me) => {
      if (!live) return;
      const isM = Boolean(me.enabled && me.member);
      setMember(me.enabled ? isM : null);
      if (!isM) return;
      const items = [read, save].filter(Boolean).join(",");
      if (!items) return;
      const r = await fetch(`/api/practice/item?items=${encodeURIComponent(items)}`, { cache: "no-store" }).then((x) => x.json()).catch(() => null);
      if (!live || !r?.member) return;
      setState({ read: read ? r.marks[read]?.read : false, saved: save ? r.marks[save]?.saved : false, note: save ? r.notes[save] ?? "" : "" });
    });
    return () => { live = false; };
  }, [read, save]);

  if (member === null) return null;
  if (!member) {
    return (
      <div className="practice-bar locked">
        <Link href={`/${lang}/membership`} className="btn small">★ {read ? p.markRead : p.bookmark} · {p.note} · {p.listen} — {p.forMembers}</Link>
      </div>
    );
  }

  const toggle = async (kind: 1 | 2) => {
    const item = kind === 1 ? read! : save!;
    const on = kind === 1 ? !state.read : !state.saved;
    setState((s) => ({ ...s, [kind === 1 ? "read" : "saved"]: on }));
    const r = await post("/api/practice/mark", { item, kind, on });
    if (!r.ok) {
      setState((s) => ({ ...s, [kind === 1 ? "read" : "saved"]: !on }));
      setMsg(r.error === "slow_down" ? p.slowDown : p.failed);
    }
  };

  return (
    <div className="practice-bar">
      {read && <button type="button" className={`btn small ${state.read ? "solid" : ""}`} aria-pressed={Boolean(state.read)} onClick={() => toggle(1)}>{state.read ? p.read : p.markRead}</button>}
      {save && <button type="button" className={`btn small ${state.saved ? "solid" : ""}`} aria-pressed={Boolean(state.saved)} onClick={() => toggle(2)}>{state.saved ? p.bookmarked : p.bookmark}</button>}
      {save && <button type="button" className="btn small" aria-expanded={noteOpen} onClick={() => setNoteOpen((o) => !o)}>{p.note}{state.note ? " ✎" : ""}</button>}
      {listen && <Listen lang={lang} {...listen} member />}
      {msg && <span className="mono muted" style={{ fontSize: 12 }}>{msg}</span>}
      {save && noteOpen && <Note lang={lang} item={save} initial={state.note} onSaved={(note) => setState((s) => ({ ...s, note }))} />}
    </div>
  );
}

function Note({ lang, item, initial, onSaved }: { lang: Lang; item: string; initial: string; onSaved: (n: string) => void }) {
  const p = pt(lang);
  const [text, setText] = useState(initial);
  const [msg, setMsg] = useState("");
  const save = async (body: string) => {
    setMsg(p.saving);
    const r = await post("/api/practice/note", { item, body });
    if (r.ok) { onSaved(body.trim()); setMsg(p.saved); if (!body.trim()) setText(""); }
    else setMsg(r.error === "too_many" ? "300 notes max" : r.error === "slow_down" ? p.slowDown : p.failed);
  };
  return (
    <div className="practice-note">
      <textarea value={text} maxLength={2000} rows={4} placeholder={p.notePh} onChange={(e) => setText(e.target.value)} />
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button type="button" className="btn small solid" onClick={() => save(text)}>{p.saveNote}</button>
        {initial && <button type="button" className="btn small" onClick={() => save("")}>{p.deleteNote}</button>}
        <span className="mono muted" style={{ fontSize: 12 }}>{msg} {text.length}/2000</span>
      </div>
    </div>
  );
}

/**
 * Read aloud with the device's own voice (Web Speech API): free, private, no server use.
 * Long text is spoken in short pieces because some browsers stop long utterances.
 */
function Listen({ lang, selector, voice, member = false }: { lang: Lang; selector: string; voice: string; member?: boolean }) {
  const p = pt(lang);
  const [on, setOn] = useState(false);
  const [msg, setMsg] = useState("");
  const stopped = useRef(false);
  useEffect(() => () => { try { window.speechSynthesis?.cancel(); } catch {} }, []);
  if (!member) return null;

  const pickVoice = () => {
    const vs = window.speechSynthesis.getVoices();
    const base = voice.slice(0, 2);
    return vs.find((v) => v.lang === voice) ?? vs.find((v) => v.lang.replace("_", "-").startsWith(base)) ?? null;
  };
  const start = () => {
    const synth = window.speechSynthesis;
    if (!synth) return setMsg(p.noVoice);
    const el = document.querySelector(selector) as HTMLElement | null;
    const text = (el?.innerText ?? "").trim();
    if (!text) return;
    const v = pickVoice();
    if (!v && voice !== "en-IN") setMsg(p.noVoice);
    const pieces = text.split(/(?<=[।॥.!?\n])\s+/).flatMap((s) => (s.length > 220 ? s.match(/.{1,220}(\s|$)/g) ?? [s] : [s])).filter((s) => s.trim());
    stopped.current = false;
    synth.cancel();
    setOn(true);
    pieces.forEach((s, i) => {
      const u = new SpeechSynthesisUtterance(s);
      u.lang = voice;
      if (v) u.voice = v;
      u.rate = 0.92;
      if (i === pieces.length - 1) u.onend = () => setOn(false);
      u.onerror = () => setOn(false);
      synth.speak(u);
    });
  };
  const stop = () => { stopped.current = true; window.speechSynthesis?.cancel(); setOn(false); };
  return (
    <>
      <button type="button" className={`btn small ${on ? "solid" : ""}`} onClick={on ? stop : start}>{on ? `■ ${p.stop}` : `▶ ${p.listen}`}</button>
      {msg && <span className="mono muted" style={{ fontSize: 12 }}>{msg}</span>}
    </>
  );
}
