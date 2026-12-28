"use client";
/**
 * Site-wide bhajan player. Lives in the layout, so music keeps playing while visitors move between pages.
 * Uses the official YouTube IFrame Player API. Per YouTube's terms the player stays visible (200×200) while playing.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { t, type Lang } from "@/lib/i18n";

/** What to play: exact video IDs (preferred — nothing unexpected plays) or a whole YouTube playlist. */
export type Source = { id: string; videos?: string[]; list?: string };
type Current = { id: string; label: string };
type Ctx = { play: (src: Source, label: string) => void; stop: () => void; current: Current | null };
const PlayerCtx = createContext<Ctx>({ play: () => {}, stop: () => {}, current: null });
export const useBhajanPlayer = () => useContext(PlayerCtx);

declare global {
  interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void }
}

let apiPromise: Promise<any> | null = null;
function loadYouTubeApi(): Promise<any> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { prev?.(); resolve(window.YT); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
    });
  }
  return apiPromise;
}

export default function BhajanPlayerProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const d = t(lang).bhajan;
  const [current, setCurrent] = useState<Current | null>(null);
  const [song, setSong] = useState("");
  const [playing, setPlaying] = useState(false);
  const player = useRef<any>(null);
  const mount = useRef<HTMLDivElement>(null);

  const play = useCallback((src: Source, label: string) => {
    setCurrent({ id: src.id, label });
    setSong("");
    const load = (p: any) => {
      if (src.videos?.length) p.loadPlaylist(src.videos, 0);
      else if (src.list) p.loadPlaylist({ list: src.list, listType: "playlist", index: 0 });
    };
    loadYouTubeApi().then((YT) => {
      if (player.current?.loadPlaylist) {
        load(player.current);
        return;
      }
      const el = document.createElement("div");
      mount.current?.replaceChildren(el);
      player.current = new YT.Player(el, {
        width: 200,
        height: 200,
        playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1 },
        events: {
          onReady: (e: any) => load(e.target),
          onStateChange: (e: any) => {
            setPlaying(e.data === YT.PlayerState.PLAYING);
            const title = e.target.getVideoData?.().title;
            if (title) setSong(title);
          },
          // Some videos block embedding or are region-locked: skip them instead of stopping.
          onError: (e: any) => e.target.nextVideo(),
        },
      });
    });
  }, []);

  const stop = useCallback(() => {
    player.current?.destroy?.();
    player.current = null;
    setCurrent(null);
    setPlaying(false);
  }, []);

  useEffect(() => () => player.current?.destroy?.(), []);
  useEffect(() => { document.body.classList.toggle("player-open", !!current); }, [current]);

  return (
    <PlayerCtx.Provider value={{ play, stop, current }}>
      {children}
      <aside className={`bhajan-player ${current ? "open" : ""}`} aria-label={d.playing} aria-hidden={!current}>
        <div className="bp-video" ref={mount} />
        <div className="bp-info">
          <span className="label">{d.playing}</span>
          <b>{current?.label}</b>
          <span className="bp-song" title={song}>{song || "…"}</span>
          <div className="bp-controls">
            <button type="button" onClick={() => player.current?.previousVideo()} aria-label={d.prev}>⏮</button>
            <button type="button" onClick={() => (playing ? player.current?.pauseVideo() : player.current?.playVideo())} aria-label={playing ? d.pause : d.resume}>{playing ? "❚❚" : "▶"}</button>
            <button type="button" onClick={() => player.current?.nextVideo()} aria-label={d.next}>⏭</button>
            <button type="button" onClick={stop} aria-label={d.close}>✕</button>
          </div>
        </div>
      </aside>
    </PlayerCtx.Provider>
  );
}

export function PlayButton({ source, label, text, className = "btn solid" }: { source: Source; label: string; text: string; className?: string }) {
  const { play, current } = useBhajanPlayer();
  const active = current?.id === source.id;
  return (
    <button type="button" className={className} aria-pressed={active} onClick={() => play(source, label)}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4l14 8-14 8z" /></svg>
      {text}
    </button>
  );
}
