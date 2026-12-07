import type { NextConfig } from "next";

const api = process.env.API_URL ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  // Same-origin proxy to Laravel, so session cookies work without CORS.
  rewrites: async () => [
    { source: "/api/:path*", destination: `${api}/api/:path*` },
    { source: "/sanctum/csrf-cookie", destination: `${api}/sanctum/csrf-cookie` },
    { source: "/auth/google/:path*", destination: `${api}/auth/google/:path*` },
  ],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
