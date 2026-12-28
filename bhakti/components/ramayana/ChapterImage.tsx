"use client";
import { useEffect, useRef, useState } from "react";
import type { RamImage } from "@/lib/content";

/**
 * Chapter illustration: a small WebP in lists, the full vector painting (sharp at any size) on the chapter page.
 * If a picture can't be loaded (e.g. the Supabase "art" bucket isn't uploaded yet) it shows a quiet placeholder
 * instead of the browser's broken-image icon.
 */
export default function ChapterImage({ img, alt, variant }: { img: RamImage; alt: string; variant: "thumb" | "figure" }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  // An image that failed before React hydrated never fires onError for us, so check once on mount.
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);
  if (variant === "thumb") {
    if (failed) return <span className="ram-thumb ram-missing" aria-hidden="true" />;
    return <img ref={ref} className="ram-thumb" src={img.thumb} alt="" width={112} height={65} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
  }
  if (failed) return null;
  return (
    <figure className="ram-figure">
      <img ref={ref} src={img.src} alt={alt || img.title} title={img.title} width={img.w} height={img.h} decoding="async" style={{ width: "100%", height: "auto" }} onError={() => setFailed(true)} />
    </figure>
  );
}
