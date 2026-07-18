import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Remote image hosts. `picsum.photos` is used only for design-system demos;
    // real product media moves to the R2/CDN host in M1 (Catalog).
    remotePatterns: [
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
    ],
  },
};

export default nextConfig;
