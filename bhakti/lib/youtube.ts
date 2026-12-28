/** The 11-character id from any YouTube link (Shorts, youtu.be, watch, live, embed) or from the id itself. Null when it is not one. */
export function youTubeId(raw: string): string | null {
  const s = raw.trim();
  const ID = /^[A-Za-z0-9_-]{11}$/;
  if (ID.test(s)) return s;
  let u: URL;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^(www|m|music)\./, "");
  const part = u.pathname.split("/").filter(Boolean);
  const id = host === "youtu.be" ? part[0]
    : host === "youtube.com" || host === "youtube-nocookie.com" ? (["shorts", "embed", "live", "v"].includes(part[0]) ? part[1] : u.searchParams.get("v"))
    : null;
  return id && ID.test(id) ? id : null;
}

export const youTubeEmbed = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`;
