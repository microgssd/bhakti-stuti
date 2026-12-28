// Tells IndexNow search engines (Bing — which also feeds Copilot and other AI answers — Yandex, Seznam, Naver)
// about every page in the sitemaps. Run after a deploy that adds or changes many pages:
//   SITE=https://bhaktistuti.com INDEXNOW_KEY=<same key as in Vercel> node scripts/indexnow.mjs
const site = (process.env.SITE || process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
const key = process.env.INDEXNOW_KEY;
if (!site || !key) { console.error("Set SITE and INDEXNOW_KEY"); process.exit(1); }

const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u} → ${r.status}`); return r.text(); };
const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const files = locs(await get(`${site}/sitemap.xml`));
const urls = [];
for (const f of files) urls.push(...locs(await get(f)));
console.log(`${urls.length} URLs from ${files.length} sitemaps`);

const host = new URL(site).host;
for (let i = 0; i < urls.length; i += 10000) {
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation: `${site}/indexnow.txt`, urlList: urls.slice(i, i + 10000) }),
  });
  console.log(`batch ${i / 10000 + 1}: HTTP ${r.status}`);
}
