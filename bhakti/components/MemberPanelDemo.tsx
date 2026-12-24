"use client";
import { useEffect, useRef, useState } from "react";
import { MEMBER_PANEL_DEMO, MEMBER_PANEL_TABBAR } from "@/lib/member-panel-demo";

const FONTS = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Instrument+Sans:wght@400;500;600;700&display=swap";

/**
 * The member panel from the app design, playing by itself inside a phone frame: it glides from section to
 * section and loops (see .mp-* and @keyframes mp-tour in globals.css). Only transform and opacity animate, so it
 * runs on the GPU and stays smooth. Not interactive. It starts from the top
 * when the phone comes into view and pauses when it leaves, so it costs nothing while off screen.
 */
export default function MemberPanelDemo({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setPlaying(true); return; }
    const io = new IntersectionObserver(([e]) => setPlaying(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="phone" ref={ref} role="img" aria-label={label}>
      <link rel="stylesheet" href={FONTS} />
      <div className="phone-screen">
        <div className={`mp-demo${playing ? " playing" : ""}`}>
          <div className="mp-stage">
            <div className="mp-scroll" dangerouslySetInnerHTML={{ __html: `<div inert aria-hidden="true">${MEMBER_PANEL_DEMO}</div>` }} />
          </div>
          <div className="mp-tabbar" dangerouslySetInnerHTML={{ __html: `<div inert aria-hidden="true">${MEMBER_PANEL_TABBAR}</div>` }} />
        </div>
      </div>
    </div>
  );
}
