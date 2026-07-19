import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";

// Baseline security headers applied to every response. A strict Content-Security
// -Policy (nonce-based) is deferred to M2 auth/checkout hardening — it needs
// careful coordination with Next's inline runtime + Sentry (tracked in RISKS).
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const nextConfig: NextConfig = {
  images: {
    // Modern formats (sharp-optimized) — smaller payloads, better LCP.
    formats: ["image/avif", "image/webp"],
    // Remote image hosts. `picsum.photos` is used only for design-system demos;
    // real product media moves to the R2/CDN host in M1 (Catalog).
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
    ],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

// Sentry build integration. Source-map upload activates only when
// SENTRY_AUTH_TOKEN/org/project are present (CI/prod); otherwise it's inert.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  silent: !process.env.CI,
  widenClientFileUpload: true,
});
