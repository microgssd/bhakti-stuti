"use client";
import { useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { youTubeEmbed } from "@/lib/youtube";

/** The app video: the one from Admin → Videos (`yt`, a YouTube id), or the one that comes with the site. Only the picture loads until somebody presses play, so it costs visitors no data. */
export default function AppFilm({ lang, play, length, yt }: { lang: Lang; play: string; length: string; yt?: string | null }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const start = () => { setOn(true); ref.current?.play().catch(() => {}); };
  if (yt && on) return <div className="af on"><iframe src={youTubeEmbed(yt)} title={play} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>;
  return (
    <div className={`af${on ? " on" : ""}`}>
      <video ref={ref} poster={`/app-film/poster-${lang}.webp`} src={`/app-film/app-${lang}.mp4`} width={720} height={1280} preload="none" playsInline controls={on}
        onEnded={() => { setOn(false); ref.current?.load(); }} aria-label={play} />
      {!on && (
        <button type="button" className="af-play" onClick={start}>
          <span className="af-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path fill="currentColor" d="M8 5.200v13.600a1 1 0 0 0 1.520.85l11-6.800a1 1 0 0 0 0-1.700l-11-6.800A1 1 0 0 0 8 5.200z" /></svg></span>
          <span className="af-tx"><b>{play}</b>{!yt && <small>{length}</small>}</span>
        </button>
      )}
    </div>
  );
}
