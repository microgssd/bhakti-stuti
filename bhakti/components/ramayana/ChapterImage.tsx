import type { RamImage } from "@/lib/content";

/** Chapter illustration: a small WebP in lists, the full vector painting (sharp at any size) on the chapter page. */
export default function ChapterImage({ img, alt, variant }: { img: RamImage; alt: string; variant: "thumb" | "figure" }) {
  if (variant === "thumb") {
    return <img className="ram-thumb" src={img.thumb} alt="" width={112} height={65} loading="lazy" decoding="async" />;
  }
  return (
    <figure className="ram-figure">
      <img src={img.src} alt={alt || img.title} title={img.title} width={img.w} height={img.h} decoding="async" style={{ width: "100%", height: "auto" }} />
    </figure>
  );
}
