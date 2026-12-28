"use client";
import { useState } from "react";
import { useBhajanPlayer } from "./BhajanPlayer";

/**
 * YouTube's own player inside a reading page. The picture shows first; after a tap the video takes its place and stays
 * in view while the words scroll. Nothing is loaded from YouTube before the tap.
 */
export default function ReadAlongVideo({ video, img, title, by }: { video: string; img: string; title: string; by: string }) {
  const [on, setOn] = useState(false);
  const { stop } = useBhajanPlayer();
  if (on) {
    return (
      <div className="rav on">
        <iframe src={`https://www.youtube-nocookie.com/embed/${video}?autoplay=1&playsinline=1&rel=0`} title={title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
    );
  }
  return (
    <button type="button" className="rav" onClick={() => { stop(); setOn(true); }}>
      <img src={img} srcSet={`${img.replace(/\.webp$/, "-760.webp")} 760w, ${img} 1280w`} sizes="(max-width: 760px) 100vw, 720px" alt="" width={1280} height={720} fetchPriority="high" />
      <span className="rav-text"><span><b>{title}</b><small>{by}</small></span>
        <i aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l12 7-12 7z" /></svg></i></span>
    </button>
  );
}
