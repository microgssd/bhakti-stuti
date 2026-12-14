"use client";
import { useLayoutEffect, useRef } from "react";

/**
 * The big word of the day. It starts at `max` px and shrinks until it fits its box on one line, on every
 * screen and in every script (Bengali letters are much wider than Devanagari, which broke the old sizing).
 */
export default function FitWord({ text, lang, max, min = 44, className }: { text: string; lang: string; max: number; min?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const box = el.parentElement!;
    const fit = () => {
      let size = max;
      el.style.fontSize = `${size}px`;
      const room = box.clientWidth;
      if (el.scrollWidth > room) size = Math.max(min, Math.floor(size * (room / el.scrollWidth) * 0.98));
      el.style.fontSize = `${size}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, [text, max, min]);
  return <div ref={ref} className={className} lang={lang} style={{ fontSize: max }}>{text}</div>;
}
