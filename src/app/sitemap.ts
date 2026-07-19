import type { MetadataRoute } from "next";

import { buildSitemap } from "@/features/seo";

// Generated per request (not at build) so the build never depends on DB
// reachability (e.g. CI). Regenerated hourly.
export const dynamic = "force-dynamic";
export const revalidate = 3600;

/** /sitemap.xml — dynamically generated from catalog repositories. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return buildSitemap();
}
