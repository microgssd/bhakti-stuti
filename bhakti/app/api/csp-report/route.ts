export const dynamic = "force-dynamic";

/**
 * Browsers send a note here when a page uses something the content rules (next.config.mjs) do not list. The rules only
 * report for now. Notes go to the server log (Vercel → Logs, search "csp:"); nothing is stored.
 */
const seen = new Map<string, number>();

export async function POST(req: Request) {
  const done = new Response(null, { status: 204 });
  if (Number(req.headers.get("content-length") ?? 0) > 8000) return done;
  const raw = (await req.text().catch(() => "")).slice(0, 8000);
  try {
    const j = JSON.parse(raw);
    const r = (Array.isArray(j) ? j[0]?.body : j["csp-report"]) ?? {};
    const clean = (v: unknown) => String(v ?? "").replace(/[?#].*$/, "").replace(/[^\w:/.*'-]/g, "").slice(0, 120);
    const what = clean(r.blockedURL ?? r["blocked-uri"]), rule = clean(r.effectiveDirective ?? r["effective-directive"] ?? r["violated-directive"]), page = clean(r.documentURL ?? r["document-uri"]);
    // Browser add-ons put their own things into pages; those are not the site's.
    if (!rule || /^(chrome|moz|safari-web|safari)-extension|^about/.test(what)) return done;
    const key = `${rule} ${what}`;
    if (seen.size < 200 && Date.now() - (seen.get(key) ?? 0) > 3600_000) { seen.set(key, Date.now()); console.warn(`csp: ${rule} ${what} on ${page}`); }
  } catch {}
  return done;
}
