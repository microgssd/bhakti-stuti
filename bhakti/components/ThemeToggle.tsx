"use client";
import { useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";

const LABEL = { en: ["Night mode", "Day mode"], hi: ["रात्रि मोड", "दिन मोड"], bn: ["রাত্রি মোড", "দিনের মোড"] } as const;

/** Day / night switch. The first visit follows the device; a choice made here is remembered ("bhakti-theme"). */
export default function ThemeToggle({ lang }: { lang: Lang }) {
  const [night, setNight] = useState(false);
  useEffect(() => {
    setNight(document.documentElement.dataset.theme === "night");
    // Follow the device while the reader hasn't chosen.
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      try { if (localStorage.getItem("bhakti-theme")) return; } catch {}
      apply(e.matches);
    };
    mq?.addEventListener?.("change", onChange);
    return () => mq?.removeEventListener?.("change", onChange);
  }, []);
  const apply = (n: boolean) => {
    document.documentElement.dataset.theme = n ? "night" : "day";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", n ? "#150b09" : "#0e0e0e");
    setNight(n);
  };
  const flip = () => {
    const n = !night;
    apply(n);
    try { localStorage.setItem("bhakti-theme", n ? "night" : "day"); } catch {}
  };
  const label = LABEL[lang][night ? 1 : 0];
  return (
    <button type="button" className="theme-toggle" onClick={flip} aria-label={label} title={label}>
      {night ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" /></svg>
      )}
    </button>
  );
}
