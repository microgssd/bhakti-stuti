"use client";
import { useLayoutEffect, useRef } from "react";

/**
 * The big word of the day. It starts at `max` px and shrinks until it fits its box on one line, on every
 * screen and in every script (Bengali letters are much wider than Devanagari, which broke the old sizing).
 */
export default function FitWord({ text, lang, max, min = 64, className }: { text: string; lang: string; max: number; min?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const box = el.parentElement!;
    const floor = Math.min(24, min); // small cards ask for a smaller minimum
    const fit = () => {
      const room = box.clientWidth;
      // 1) One line, as big as fits.
      el.style.whiteSpace = "nowrap";
      el.style.fontSize = `${max}px`;
      let size = max;
      if (el.scrollWidth > room) size = Math.floor(max * (room / el.scrollWidth) * 0.98);
      // 2) A long phrase ("तमसो मा ज्योतिर्गमय") would get tiny on a phone: let it go onto two lines instead,
      //    at the biggest size where every word still fits the box.
      if (size < min && /\s/.test(text)) {
        el.style.whiteSpace = "normal";
        size = Math.min(max, Math.round(min * 1.9));
        el.style.fontSize = `${size}px`;
        while (size > floor && el.scrollWidth > room) { size = Math.floor(size * 0.93); el.style.fontSize = `${size}px`; }
        return;
      }
      // 3) One long single word: keep it on one line and let it shrink further rather than spill out.
      el.style.fontSize = `${Math.max(Math.min(size, max), floor)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, [text, max, min]);
  return <div ref={ref} className={className} lang={lang} style={{ fontSize: max }}>{text}</div>;
}
