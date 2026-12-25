"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useBhajanPlayer } from "./BhajanPlayer";
import type { Lang } from "@/lib/i18n";
import type { TutText } from "@/lib/i18n-tutorials";
import type { TutCard } from "@/lib/tutorials";
import { youTubeEmbed } from "@/lib/youtube";

const Tri = () => <i className="tu-tri" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5v14l11-7z" /></svg></i>;
const Pic = ({ c }: { c: TutCard }) => (c.img ? <img src={c.img} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" /> : <span className="tu-nopic" />);
const can = (c: TutCard) => !!(c.yt || c.film);

/** YouTube's own player, or the app video that comes with the site. Nothing loads from YouTube's player before a tap. */
function Video({ c }: { c: TutCard }) {
  if (c.film) return <video key={c.film} src={c.film} autoPlay controls playsInline aria-label={c.title} />;
  return <iframe key={c.yt} src={youTubeEmbed(c.yt!)} title={c.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />;
}

/** Tutorials. Phones: "What would you like to do?", with a full-screen player. Computers: a reel player beside the titles. */
export default function Tutorials({ lang, cards, t, download, external }: { lang: Lang; cards: TutCard[]; t: TutText; download: string; external: boolean }) {
  const { stop } = useBhajanPlayer();
  const [full, setFull] = useState<string | null>(null); // the phone's player
  const [sel, setSel] = useState(() => (cards.find(can) ?? cards[0])?.id);
  const [on, setOn] = useState(false); // the computer's player is running
  const x = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLElement | null>(null);

  const how = cards.filter((c) => c.grp === "how"), more = cards.filter((c) => c.grp !== "how");
  const play = cards.filter(can);
  const cur = cards.find((c) => c.id === full);
  const pick = cards.find((c) => c.id === sel) ?? cards[0];

  const open = (id: string) => {
    stop();
    back.current = document.activeElement as HTMLElement | null;
    window.history.pushState(null, "", `#${id}`); // the phone's Back button closes the video
    setFull(id);
  };
  const close = useCallback(() => { setFull(null); window.history.replaceState(null, "", window.location.pathname + window.location.search); }, []);
  const next = () => { const i = play.findIndex((c) => c.id === full); setFull(play[(i + 1) % play.length].id); };

  useEffect(() => {
    const id = window.location.hash.slice(1);
    const c = cards.find((k) => k.id === id);
    if (!c) return;
    setSel(id);
    if (can(c) && window.matchMedia("(max-width: 899px)").matches) setFull(id);
    else document.getElementById(`how-${id}`)?.scrollIntoView({ block: "center" }); // no video yet: its steps
    // Only a link such as /learn#japa opens a video on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!full) return;
    const pop = () => setFull(null), key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("popstate", pop);
    window.addEventListener("keydown", key);
    document.documentElement.classList.add("tu-open");
    x.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener("popstate", pop);
      window.removeEventListener("keydown", key);
      document.documentElement.classList.remove("tu-open");
      back.current?.focus?.({ preventScroll: true });
    };
  }, [!!full, close]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (c: TutCard) => { setSel(c.id); if (on) { stop(); setOn(can(c)); } };
  const Get = () => (external ? <a className="tu-dl" href={download} target="_blank" rel="noreferrer">{t.dl}</a> : <Link className="tu-dl" href={download}>{t.dl}</Link>);
  const Ask = () => <p className="tu-ask">{t.fq} <Link href={`/${lang}/ask`}>{t.fa}</Link></p>;
  const list = (g: TutCard["grp"], title: string) => {
    const some = cards.filter((c) => c.grp === g);
    return some.length > 0 && (
      <section>
        <h2>{title}</h2>
        {some.map((c) => (
          <button type="button" key={c.id} className="tu-row" aria-pressed={c.id === pick?.id} onClick={() => choose(c)}><Pic c={c} /><b>{c.title}</b></button>
        ))}
      </section>
    );
  };

  return (
    <div className="tu" data-lang={lang}>
      <div className="tu-ph">
        <div className="wrap">
          <h1>{t.h}</h1>
          <p className="tu-sub">{t.s}</p>
          {how.map((c) => (
            <article className="tu-how" key={c.id} id={`how-${c.id}`}>
              {can(c) ? <button type="button" className="tu-pic" onClick={() => open(c.id)} aria-label={`${t.play}: ${c.title}`}><Pic c={c} /><Tri /></button> : <span className="tu-pic"><Pic c={c} /></span>}
              <div><h2>{c.title}</h2>{c.steps.length ? <ol>{c.steps.map((s) => <li key={s}>{s}</li>)}</ol> : <p>{c.about}</p>}</div>
            </article>
          ))}
        </div>
        <div className="tu-more"><div className="wrap">
          {more.length > 0 && <h2>{t.more}</h2>}
          {more.map((c) => {
            const body = <><Pic c={c} /><span><b>{c.title}</b><span>{c.about}</span>{can(c) && <em>{t.watch}</em>}</span></>;
            return can(c) ? <button type="button" className="tu-card" key={c.id} onClick={() => open(c.id)}>{body}</button> : <div className="tu-card" key={c.id}>{body}</div>;
          })}
          <Get /><Ask />
        </div></div>
      </div>

      {pick && (
        <div className="tu-pc"><div className="wrap">
          <h1>{t.pc}</h1>
          <p className="tu-sub">{t.pcs}</p>
          <div className="tu-cols">
            <div className="tu-reel">
              <div className="tu-frame">
                {on && can(pick) ? <Video c={pick} /> : can(pick)
                  ? <button type="button" onClick={() => { stop(); setOn(true); }} aria-label={`${t.play}: ${pick.title}`}><Pic c={pick} /><Tri /></button>
                  : <Pic c={pick} />}
              </div>
              <div className="tu-say" aria-live="polite"><h2>{pick.title}</h2><p>{pick.about}</p>{pick.steps.length > 0 && <ol>{pick.steps.map((s) => <li key={s}>{s}</li>)}</ol>}</div>
            </div>
            <div>{list("how", t.how)}</div>
            <div>
              {list("why", t.why)}{list("new", t.new)}
              <div className="tu-keep"><h2>{t.keep}</h2><p>{t.keeps}</p><Get /></div>
              <Ask />
            </div>
          </div>
        </div></div>
      )}

      {cur && can(cur) && (
        <div className="tu-full" role="dialog" aria-modal="true" aria-label={cur.title}>
          <div className="tu-vid"><Video c={cur} /></div>
          <div className="tu-bar">
            <div><b>{cur.title}</b><span>{cur.about}</span>{cur.yt && <small>{t.yt}</small>}</div>
            <div className="tu-btns">
              {play.length > 1 && <button type="button" className="tu-next" onClick={next}>{t.next}</button>}
              <button type="button" className="tu-x" ref={x} onClick={close} aria-label={t.close}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
