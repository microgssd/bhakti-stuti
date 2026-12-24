"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";

export type DriftCard = { href: string; img?: string; title: string; tags: string[] };

/**
 * A row of story covers that drifts slowly sideways on its own. It stops while the visitor hovers, touches or tabs
 * into it, and can be swiped or scrolled by hand. People who ask for less motion get a still row they scroll.
 * The cards are drawn twice so the drift can loop without a jump; the second copy is hidden from screen readers.
 */
export default function StoryDrift({ cards, label }: { cards: DriftCard[]; label: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = rail.current, t = track.current;
    if (!r || !t) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let held = false, resumeAt = 0, last = 0, pos = r.scrollLeft, raf = 0;
    const hold = () => { held = true; };
    const release = () => { held = false; resumeAt = performance.now() + 1500; };
    const ev: [string, () => void][] = [["mouseenter", hold], ["mouseleave", release], ["touchstart", hold], ["touchend", release], ["focusin", hold], ["focusout", release]];
    ev.forEach(([e, f]) => r.addEventListener(e, f, { passive: true }));
    const step = (now: number) => {
      const dt = Math.min(last ? now - last : 16, 64);
      last = now;
      const half = t.scrollWidth / 2;
      const loops = half > r.clientWidth; // too few stories to fill the row: stay still
      if (loops && !held && now > resumeAt && !document.hidden) {
        pos += dt * 0.035;
        if (pos >= half) pos -= half;
        r.scrollLeft = pos;
      } else {
        pos = r.scrollLeft;
        if (loops && pos >= half) { pos -= half; r.scrollLeft = pos; }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); ev.forEach(([e, f]) => r.removeEventListener(e, f)); };
  }, [cards.length]);

  const card = (c: DriftCard, copy: boolean) => (
    <Link key={(copy ? "b-" : "a-") + c.href} href={c.href} className="kt2-card" {...(copy ? { "aria-hidden": true, tabIndex: -1 } : {})}>
      <span className="kt2-img" style={c.img ? { backgroundImage: `url(${c.img})` } : undefined}>{!c.img && <span className="kt2-om" aria-hidden="true">ॐ</span>}</span>
      <span className="kt2-book" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18"><path d="M3 5.5C5.5 4 9 4 12 6c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5z M12 6v13.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
      </span>
      <span className="kt2-meta"><b>{c.title}</b><span className="kt2-tags">{c.tags.map((x) => <span key={x}>{x}</span>)}</span></span>
    </Link>
  );
  return (
    <div className="kt2-rail" ref={rail} role="region" aria-label={label} tabIndex={0}>
      <div className="kt2-track" ref={track}>
        {cards.map((c) => card(c, false))}
        {cards.map((c) => card(c, true))}
      </div>
    </div>
  );
}
