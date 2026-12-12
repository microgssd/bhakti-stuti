/** @type {import('next').NextConfig} */
const security = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  // Narrow CSP that cannot break YouTube, Razorpay or Google sign-in: no framing by other sites, no plugins, no <base> tricks.
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Scripture JSON is read from disk on the server, so it ships with the serverless functions.
    outputFileTracingIncludes: { "/**/*": ["./data/**/*"] },
    // The big files are then trimmed per route after the build: scripts/trim-traces.mjs (npm postbuild).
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
