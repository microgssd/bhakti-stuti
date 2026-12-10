import type { RamImage } from "@/lib/content";

/**
 * Chapter illustration. Never shown larger than the file's own pixel size, so it stays sharp:
 * "thumb" crops to a small 16:9 box for lists, "figure" shows the whole picture at its natural size.
 */
export default function ChapterImage({ img, alt, variant }: { img: RamImage; alt: string; variant: "thumb" | "figure" }) {
  if (variant === "thumb") {
    return <img className="ram-thumb" src={img.src} alt="" width={112} height={63} loading="lazy" decoding="async" />;
  }
  return (
    <figure className="ram-figure" style={{ maxWidth: img.w }}>
      <img src={img.src} alt={alt} width={img.w} height={img.h} decoding="async" />
    </figure>
  );
}
