# SEO & analytics — how it works and what to set up

## Already in the code
- `/robots.txt` — open to Google, Bing and AI search crawlers (OAI-SearchBot, Claude-SearchBot, PerplexityBot, Google-Extended…); private areas closed.
- `/sitemap.xml` — index of 6 sitemaps (~17,600 URLs in 3 languages), each URL with hreflang links to its en/hi/bn versions.
- Every page: canonical + hreflang (HTTP `Link` header from middleware.ts, and in the HTML on the main pages).
- Titles and descriptions in the page's own language; Open Graph/WhatsApp preview images in `public/og/`.
- Structured data: WebSite + Organization (every page), Book (Gita), BreadcrumbList + CreativeWork (Gita verses), BreadcrumbList (chapters).
- `/llms.txt` — plain-text site map for AI assistants.
- Private pages are `noindex` (and `X-Robots-Tag: noindex`).

## Vercel environment variables (Settings → Environment Variables → Production, then Redeploy)
| Name | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://yourdomain.com` once the domain is connected (no trailing slash) |
| `NEXT_PUBLIC_GA_ID` | GA4 Measurement ID `G-XXXXXXXXXX` |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Search Console "HTML tag" — only the `content` value |
| `NEXT_PUBLIC_BING_VERIFICATION` | Bing "Meta tag" — only the `content` value |
| `INDEXNOW_KEY` | any 32 hex characters, e.g. from https://www.bing.com/indexnow/getstarted |

## Order of steps
1. Buy the domain → Vercel → Project → Settings → Domains → add `yourdomain.com` and `www.yourdomain.com`; make `yourdomain.com` primary and let Vercel redirect the other one and `bhaktistuti.vercel.app` to it.
2. Set `NEXT_PUBLIC_SITE_URL`, redeploy.
3. Google Search Console → add a **Domain** property (DNS TXT record) or URL-prefix property with the HTML tag → Sitemaps → submit `https://yourdomain.com/sitemap.xml`.
4. Bing Webmaster Tools → "Import from Google Search Console" (fastest) → submit the same sitemap.
5. Google Analytics → Admin → Data streams → Web → copy the Measurement ID into `NEXT_PUBLIC_GA_ID`, redeploy. Check "Enhanced measurement → Page changes based on browser history events" is on.
6. After big content updates: `SITE=https://yourdomain.com INDEXNOW_KEY=… node scripts/indexnow.mjs`.

## Checking
- https://search.google.com/test/rich-results — paste a Gita verse URL (expects Breadcrumbs).
- Search Console → Pages / Sitemaps after a few days; URL Inspection → "Request indexing" for the home page and /gita.
