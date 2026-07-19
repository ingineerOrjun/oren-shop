import type { MetadataRoute } from "next";

import { SITE_URL } from "../constants";

/**
 * robots policy — allow public catalog crawling; disallow private/functional
 * routes (search results, cart, checkout, account, API). References the sitemap.
 */
export function buildRobots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/search", "/cart", "/checkout", "/account", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
