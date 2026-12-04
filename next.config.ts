import type { NextConfig } from "next";
import { assertPublicEnv } from "./src/lib/contact/config";
import { securityHeaders } from "./src/lib/security-headers";

assertPublicEnv(process.env);

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders(process.env) }];
  },
  async redirects() {
    return [
      // Renamed 2026-11-27 (Kyle): keeps shared links and search results working.
      {
        source: "/work/ai-document-pipelines",
        destination: "/work/working-entrepreneurs",
        permanent: true,
      },
    ];
  },
  partialPrefetching: true,
  // The admin compares this deployment's post files with main's (live status).
  outputFileTracingIncludes: {
    "/admin": ["./content/blog/*.mdx"],
    "/admin/**": ["./content/blog/*.mdx"],
  },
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
