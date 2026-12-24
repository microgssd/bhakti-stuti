/** @type {import('next').NextConfig} */

const origin = (v) => { try { return new URL(v).origin; } catch { return ""; } };
const supabase = origin(process.env.NEXT_PUBLIC_SUPABASE_URL);
const art = origin(process.env.NEXT_PUBLIC_ART_BASE_URL);
const audio = [process.env.AUDIO_GITA_URL, process.env.AUDIO_CHANAKYA_URL].map(origin);
const from = (...a) => [...new Set(a.flat().filter(Boolean))].join(" ");

// Everything a page may load, and from where. For now browsers only report what is not on the list (/api/csp-report);
// once the live site shows no reports, the name below changes to Content-Security-Policy and they block it.
// The pages are ready-made and shared by all visitors, so inline scripts are allowed as a group ('unsafe-inline'):
// a one-time code for each script would mean building every page again for every visitor.
const rules = [
  "default-src 'self'",
  `script-src ${from("'self'", "'unsafe-inline'", "https://checkout.razorpay.com", "https://www.youtube.com", "https://s.ytimg.com", "https://www.googletagmanager.com", "https://va.vercel-scripts.com", "https://vercel.live")}`,
  `style-src ${from("'self'", "'unsafe-inline'", "https://fonts.googleapis.com")}`,
  `font-src ${from("'self'", "data:", "https://fonts.gstatic.com")}`,
  `img-src ${from("'self'", "data:", "blob:", supabase, art, "https://i.ytimg.com", "https://*.googleusercontent.com", "https://*.razorpay.com", "https://*.google-analytics.com", "https://www.googletagmanager.com")}`,
  `media-src ${from("'self'", "blob:", supabase, "https://*.pages.dev", audio)}`,
  `connect-src ${from("'self'", supabase, supabase.replace(/^http/, "ws"), "https://*.pages.dev", audio, "https://*.razorpay.com", "https://*.google-analytics.com", "https://*.analytics.google.com", "https://www.googletagmanager.com")}`,
  `frame-src ${from("'self'", "https://www.youtube-nocookie.com", "https://www.youtube.com", "https://*.razorpay.com")}`,
  "worker-src 'self' blob:",
  "form-action 'self' https://*.razorpay.com",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
  "report-uri /api/csp-report",
].join("; ");

const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  // Narrow CSP that cannot break YouTube, Razorpay or Google sign-in: no framing by other sites, no plugins, no <base> tricks.
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
  { key: "Content-Security-Policy-Report-Only", value: rules },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Pictures are already sized and compressed. Off, because the built-in picture resizer had serious security holes.
  images: { unoptimized: true },
  // Used only for the Excel export of orders; loaded as it is instead of being packed.
  serverExternalPackages: ["exceljs"],
  // Scripture JSON is read from disk on the server, so it ships with the serverless functions.
  // The big files are then trimmed per route after the build: scripts/trim-traces.mjs (npm postbuild).
  outputFileTracingIncludes: { "/**/*": ["./data/**/*"] },
  experimental: {
    // Same as before Next.js 15: a page opened a moment ago shows again at once, without asking the server.
    staleTimes: { dynamic: 30, static: 300 },
  },
  async headers() {
    return [
      { source: "/:path*", headers: security },
      // Member, admin and API responses are personal: never cache them in shared caches.
      ...["practice", "shree", "me", "admin", "members", "shop", "membership", "auth"].map((p) => ({
        source: `/api/${p}/:path*`,
        headers: [{ key: "Cache-Control", value: "private, no-store" }],
      })),
    ];
  },
};
export default nextConfig;
