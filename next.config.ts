import type { NextConfig } from "next";
// Validate public configuration before Next.js inlines it into browser bundles.
import "./src/config/env";

const revision = process.env.VERCEL_GIT_COMMIT_SHA;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Query strings can contain one-time codes, action arguments contain form data.
  logging: {
    incomingRequests: { ignore: [/\?/] },
    serverFunctions: false,
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          ...(revision && /^[0-9a-f]{40}$/.test(revision)
            ? [{ key: "X-App-Revision", value: revision }]
            : []),
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
};

export default nextConfig;
