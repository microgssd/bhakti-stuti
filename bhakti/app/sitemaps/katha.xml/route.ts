import { SITE_URL, LANGS_SEO } from "@/lib/site";
import { listStories } from "@/lib/katha";

// Stories are added from the admin panel, so this sitemap refreshes once a day instead of only on deploy.
export const revalidate = 86400;

export async function GET() {
  let slugs: string[] = [];
  try {
    slugs = (await listStories()).filter((s) => s.published !== false).map((s) => s.slug);
  } catch {
    slugs = [];
  }
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = slugs.flatMap((slug) => {
    const rest = `/katha/${slug}`;
    const alts = [...LANGS_SEO.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE_URL}/${l}${rest}"/>`), `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/en${rest}"/>`].join("");
    return LANGS_SEO.map((l) => `<url><loc>${SITE_URL}/${l}${rest}</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority>${alts}</url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
