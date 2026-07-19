import type { MetadataRoute } from "next";

import { categoryRepository, productRepository } from "@/features/catalog";

import { absoluteUrl } from "../constants";

/**
 * Build the sitemap from repositories (never Prisma directly). Priorities
 * reflect business importance: Home > Categories > Products > static pages.
 * Split into a sitemap index if this ever exceeds ~50k URLs.
 */
export async function buildSitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([
    productRepository.listSlugsForSitemap(),
    categoryRepository.listSitemapEntries(),
  ]);

  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: absoluteUrl("/products"), lastModified: now, changeFrequency: "daily", priority: 0.6 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: absoluteUrl(`/c/${c.path}`),
    lastModified: c.updatedAt,
    changeFrequency: "daily",
    priority: 0.8,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: absoluteUrl(`/p/${p.slug}`),
    lastModified: p.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
