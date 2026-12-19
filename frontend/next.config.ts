import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: "http", hostname: "localhost" }, { protocol: "https", hostname: "**" }] },
  // Production (Render): the browser calls same-origin /api/*, proxied to the FastAPI backend in the same container.
  async rewrites() {
    const backend = process.env.INTERNAL_API_URL;
    return backend ? [{ source: "/api/:path*", destination: `${backend}/:path*` }] : [];
  },
};
export default nextConfig;
