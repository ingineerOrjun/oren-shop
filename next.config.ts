import { withSentryConfig } from "@sentry/nextjs";
import type { NextConfig } from "next";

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
};

// Sentry build integration. Source-map upload activates only when
// SENTRY_AUTH_TOKEN/org/project are present (CI/prod); otherwise it's inert.
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  silent: !process.env.CI,
  disableLogger: true,
  widenClientFileUpload: true,
});
