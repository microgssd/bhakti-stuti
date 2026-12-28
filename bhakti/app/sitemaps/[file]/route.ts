import { SITE_URL, LANGS_SEO } from "@/lib/site";
import { SITEMAP_FILES, sitemapEntries, type SitemapFile } from "@/lib/sitemap";

// Built once at deploy time (the scripture data is on disk then); a new deploy refreshes it.
export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return SITEMAP_FILES.map((f) => ({ file: `${f}.xml` }));
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

export async function GET(_req: Request, props: { params: Promise<{ file: string }> }) {
  const params = await props.params;
  const name = params.file.replace(/\.xml$/, "") as SitemapFile;
  if (!SITEMAP_FILES.includes(name)) return new Response("Not found", { status: 404 });
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls: string[] = [];
  for (const e of sitemapEntries(name)) {
    const alts = [...LANGS_SEO.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${esc(`${SITE_URL}/${l}${e.rest}`)}"/>`), `<xhtml:link rel="alternate" hreflang="x-default" href="${esc(`${SITE_URL}/en${e.rest}`)}"/>`].join("");
    for (const l of LANGS_SEO) {
      urls.push(`<url><loc>${esc(`${SITE_URL}/${l}${e.rest}`)}</loc><lastmod>${lastmod}</lastmod><changefreq>${e.changefreq}</changefreq><priority>${e.priority.toFixed(1)}</priority>${alts}</url>`);
    }
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
}
