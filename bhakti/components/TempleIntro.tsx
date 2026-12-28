"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Opening animation: the temple doors swing open and the view moves through the doorway onto the site.
 * Plays once per browser session. Tap/click or the Skip button ends it. Reduced-motion users get a short fade.
 * An inline script in the layout adds `intro-seen` to <html> before paint, so returning visitors never see a flash.
 */
const KEY = "bhakti-intro-seen";

export default function TempleIntro({ skipLabel }: { skipLabel: string }) {
  const [phase, setPhase] = useState<"wait" | "play" | "done">("wait");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (document.documentElement.classList.contains("intro-seen")) return setPhase("done");
    document.body.style.overflow = "hidden";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const imgs = Array.from(document.querySelectorAll<HTMLImageElement>(".temple-intro img"));
    const ready = Promise.all(imgs.map((i) => (i.complete ? Promise.resolve() : i.decode().catch(() => undefined))));
    const giveUp = new Promise((r) => setTimeout(r, 2500));
    Promise.race([ready, giveUp]).then(() => {
      setPhase("play");
      timers.current.push(window.setTimeout(finish, reduce ? 900 : 4200));
    });
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finish() {
    try { sessionStorage.setItem(KEY, "1"); } catch {}
    document.documentElement.classList.add("intro-seen");
    document.body.style.overflow = "";
    setPhase("done");
  }

  if (phase === "done") return null;
  return (
    <div className={`temple-intro ${phase === "play" ? "go" : ""}`} onClick={finish} aria-hidden="true">
      <div className="ti-stage">
        <img className="ti-door ti-left" src="/intro/door-left.webp" alt="" draggable={false} />
        <img className="ti-door ti-right" src="/intro/door-right.webp" alt="" draggable={false} />
        <img className="ti-frame" src="/intro/frame.webp" alt="" draggable={false} />
      </div>
      <button className="ti-skip" onClick={(e) => { e.stopPropagation(); finish(); }} aria-hidden="false">{skipLabel} →</button>
    </div>
  );
}
