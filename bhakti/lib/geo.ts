/**
 * Visitor IP and approximate location from request headers.
 * Vercel (and Cloudflare for the country) add these for free; locally they are empty.
 */
export function visitorGeo(h: Headers) {
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || null;
  const dec = (v: string | null) => { if (!v) return null; try { return decodeURIComponent(v); } catch { return v; } };
  return {
    ip,
    city: dec(h.get("x-vercel-ip-city")),
    region: dec(h.get("x-vercel-ip-country-region")),
    country: h.get("x-vercel-ip-country") || h.get("cf-ipcountry") || null,
  };
}
