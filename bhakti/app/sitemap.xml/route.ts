import { SITE_URL } from "@/lib/site";
import { SITEMAP_FILES } from "@/lib/sitemap";

export const dynamic = "force-static";

/** Sitemap index: submit this one URL (/sitemap.xml) in Google Search Console and Bing Webmaster Tools. */
export function GET() {
  const lastmod = new Date().toISOString().slice(0, 10);
  const items = [...SITEMAP_FILES.map((f) => `${f}.xml`), "katha.xml"]
    .map((f) => `<sitemap><loc>${SITE_URL}/sitemaps/${f}</loc><lastmod>${lastmod}</lastmod></sitemap>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</sitemapindex>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
