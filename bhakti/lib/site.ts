/**
 * The site's public address and the SEO helpers built on it.
 * Set NEXT_PUBLIC_SITE_URL in Vercel (e.g. https://bhaktistuti.com) once the domain is connected; until then the
 * vercel.app address is used. Everything — canonical links, hreflang, sitemaps, Open Graph, JSON-LD — follows it.
 */
import type { Metadata } from "next";
import type { Lang } from "./i18n";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://bhaktistuti.vercel.app").replace(/\/+$/, "");
export const SITE_NAME = "Bhakti-Stuti";
export const LANGS_SEO: Lang[] = ["en", "hi", "bn"];
/** Open Graph locale per site language. */
export const OG_LOCALE: Record<Lang, string> = { en: "en_IN", hi: "hi_IN", bn: "bn_IN" };

export const abs = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * canonical + hreflang for a page that exists in all three languages.
 * `rest` is the path after the language, e.g. "/gita/2/47" ("" for the home page).
 */
export function alternates(lang: Lang, rest: string): NonNullable<Metadata["alternates"]> {
  const languages: Record<string, string> = {};
  for (const l of LANGS_SEO) languages[l] = abs(`/${l}${rest}`);
  languages["x-default"] = abs(`/en${rest}`);
  return { canonical: abs(`/${lang}${rest}`), languages };
}

/** Full page metadata: title, description, canonical/hreflang and Open Graph/Twitter cards. */
export function pageMeta(
  lang: Lang,
  rest: string,
  o: { title: string; description?: string; image?: string; type?: "website" | "article"; absoluteTitle?: boolean },
): Metadata {
  const image = o.image ? abs(o.image) : abs("/og/default.jpg");
  const description = o.description ? clip(o.description, 158) : undefined;
  return {
    title: o.absoluteTitle ? { absolute: o.title } : o.title,
    description,
    alternates: alternates(lang, rest),
    openGraph: {
      type: o.type ?? "website",
      siteName: SITE_NAME,
      locale: OG_LOCALE[lang],
      url: abs(`/${lang}${rest}`),
      title: o.title,
      description,
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title: o.title, description, images: [image] },
  };
}

/** Shortens text to a search-snippet length at a word boundary. */
export function clip(s: string, n: number) {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  const sp = cut.lastIndexOf(" ");
  return `${(sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[,;:\-–—]$/, "")}…`;
}

/** Robots meta for private or per-user pages. */
export const NOINDEX: Metadata["robots"] = { index: false, follow: false };
