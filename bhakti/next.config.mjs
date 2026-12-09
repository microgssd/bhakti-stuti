/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    // Scripture JSON is read from disk on the server; make sure it ships with the serverless functions.
    outputFileTracingIncludes: { "/**/*": ["./data/**/*"] },
  },
};
export default nextConfig;
