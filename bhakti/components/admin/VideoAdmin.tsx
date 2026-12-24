"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { T3, TutGroup, Tutorial } from "@/lib/tutorials";
import { youTubeId } from "@/lib/youtube";

const LANGS = [["en", "English"], ["hi", "Hindi"], ["bn", "Bengali"]] as const;
const GROUPS: [TutGroup, string][] = [["how", "How to use it"], ["why", "Why get the app"], ["new", "What’s new"]];
const e3 = (): T3 => ({ en: "", hi: "", bn: "" });
const link = (id: string) => (id ? `https://youtu.be/${id}` : "");
const blank = (grp: TutGroup): Tutorial => ({ id: "", grp, title: e3(), about: e3(), steps: [], videos: e3(), hidden: false, own: false });

async function post(body: unknown) {
  const r = await fetch("/api/admin/tutorials", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `Error ${r.status}`);
}

/** Admin → Videos: one card per topic, with a YouTube link for each language. */
export default function VideoAdmin({ list, lang }: { list: Tutorial[]; lang: string }) {
  const router = useRouter();
  const [add, setAdd] = useState<TutGroup | null>(null);
  const count = (l: "en" | "hi" | "bn") => list.filter((t) => t.videos[l]).length;
  return (
    <div className="va">
      <p className="va-sum">{LANGS.map(([l, n]) => <span key={l}><b>{count(l)}</b> of {list.length} in {n}</span>)}<a href={`/${lang}/learn`} target="_blank" rel="noreferrer">See the page ↗</a></p>
      <p className="va-tip">Each reader sees the video in their own language. If that one is empty, they see one of the others until you add it. In YouTube, set the video to Public or Unlisted.</p>
      {GROUPS.map(([g, name]) => {
        const some = list.filter((t) => t.grp === g);
        return (
          <section key={g}>
            <div className="va-head"><h2>{name}{g === "why" && <small>Website only</small>}</h2>{add !== g && <button type="button" className="btn small" onClick={() => setAdd(g)}>Add a topic</button>}</div>
            {some.map((t, i) => <Topic key={`${t.id}:${JSON.stringify(t)}`} t={t} first={i === 0} last={i === some.length - 1} done={() => router.refresh()} />)}
            {add === g && <Topic t={blank(g)} first last isNew done={() => { setAdd(null); router.refresh(); }} cancel={() => setAdd(null)} />}
          </section>
        );
      })}
    </div>
  );
}

function Topic({ t, first, last, isNew, done, cancel }: { t: Tutorial; first: boolean; last: boolean; isNew?: boolean; done: () => void; cancel?: () => void }) {
  const [s, setS] = useState<Tutorial>({ ...t, videos: { en: link(t.videos.en), hi: link(t.videos.hi), bn: link(t.videos.bn) } });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const name = t.title.en || t.title.hi || t.title.bn || "New topic";
  const dirty = isNew || JSON.stringify({ ...s, videos: { en: youTubeId(s.videos.en) ?? s.videos.en, hi: youTubeId(s.videos.hi) ?? s.videos.hi, bn: youTubeId(s.videos.bn) ?? s.videos.bn } }) !== JSON.stringify(t);
  const run = async (body: unknown, ok: string) => {
    setBusy(true); setMsg(null);
    try { await post(body); setMsg({ ok: true, text: ok }); done(); } catch (e) { setMsg({ ok: false, text: (e as Error).message }); }
    setBusy(false);
  };
  const words = (k: "title" | "about", l: keyof T3, v: string) => setS((o) => ({ ...o, [k]: { ...o[k], [l]: v } }));
  const step = (i: number, l: keyof T3, v: string) => setS((o) => ({ ...o, steps: Array.from({ length: Math.max(3, o.steps.length) }, (_, k) => (k === i ? { ...e3(), ...o.steps[k], [l]: v } : o.steps[k] ?? e3())) }));

  return (
    <form className={`adm-card va-topic${s.hidden ? " off" : ""}`} aria-label={name} onSubmit={(e) => { e.preventDefault(); run({ topic: s }, "Saved. The website and the app show it now."); }}>
      <div className="va-top">
        <h3>{name}</h3>
        {t.id === "app" && <small>Also the video on the home page and the app page. Without a link, the video already on the site plays.</small>}
        {!isNew && (
          <span className="va-tools">
            <button type="button" className="btn small" disabled={first || busy} onClick={() => run({ action: "move", id: t.id, by: -1 }, "Moved up.")} aria-label={`Move ${name} up`}>↑</button>
            <button type="button" className="btn small" disabled={last || busy} onClick={() => run({ action: "move", id: t.id, by: 1 }, "Moved down.")} aria-label={`Move ${name} down`}>↓</button>
          </span>
        )}
      </div>
      <div className="va-links">
        {LANGS.map(([l, n]) => {
          const id = youTubeId(s.videos[l]), typed = s.videos[l].trim();
          return (
            <div className="va-link" key={l}>
              {id ? <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer" aria-label={`Open the ${n} video in YouTube`}><img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" /></a> : <span className="va-none" aria-hidden="true" />}
              <label>{n}<input type="text" inputMode="url" autoComplete="off" spellCheck={false} data-yt placeholder="Paste the YouTube link" value={s.videos[l]} onChange={(e) => { const v = e.target.value; setMsg(null); setS((o) => ({ ...o, videos: { ...o.videos, [l]: v } })); }} />
                {typed && !id && <em>This is not a YouTube video link.</em>}
              </label>
            </div>
          );
        })}
      </div>
      <details open={isNew}>
        <summary>Title and steps</summary>
        {LANGS.map(([l, n]) => (
          <fieldset key={l} lang={l}>
            <legend>{n}</legend>
            <label>Title<input value={s.title[l]} maxLength={80} onChange={(e) => words("title", l, e.target.value)} /></label>
            <label>One line about it<input value={s.about[l]} maxLength={240} onChange={(e) => words("about", l, e.target.value)} /></label>
            {Array.from({ length: Math.max(3, s.steps.length) }, (_, i) => <label key={i}>Step {i + 1}{s.steps.length === 0 && " (if it needs steps)"}<input value={s.steps[i]?.[l] ?? ""} maxLength={160} onChange={(e) => step(i, l, e.target.value)} /></label>)}
          </fieldset>
        ))}
      </details>
      {msg && <p role="status" className={msg.ok ? "notice" : "notice err-notice"}>{msg.text}</p>}
      <div className="va-foot">
        <label className="check"><input type="checkbox" checked={!s.hidden} onChange={(e) => setS((o) => ({ ...o, hidden: !e.target.checked }))} /> Show it</label>
        {cancel && <button type="button" className="btn small" onClick={cancel}>Cancel</button>}
        {!isNew && !t.own && <button type="button" className="btn small danger" disabled={busy} onClick={() => { if (confirm(`Delete “${name}”? This cannot be undone.`)) run({ action: "delete", id: t.id }, "Deleted."); }}>Delete</button>}
        <button type="submit" className="btn solid" disabled={busy || !dirty}>{busy ? "Saving…" : dirty ? "Save" : "Saved"}</button>
      </div>
    </form>
  );
}
