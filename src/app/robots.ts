import type { MetadataRoute } from "next";

import { buildRobots } from "@/features/seo";

/** /robots.txt — dynamically generated. */
export default function robots(): MetadataRoute.Robots {
  return buildRobots();
}
