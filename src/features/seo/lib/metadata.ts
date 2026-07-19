import type { Metadata } from "next";

import type { CategoryNode, ProductDetail } from "@/features/catalog";

import {
  absoluteUrl,
  DEFAULT_OG_IMAGE,
  LOCALE,
  SITE_NAME,
  SITE_TAGLINE,
  TWITTER_HANDLE,
} from "../constants";
import { categoryCanonical } from "./canonical";

/**
 * Centralized metadata builders. Every route delegates here — no route
 * constructs title/OG/canonical/robots by hand (single source of truth).
 */

const INDEXABLE: Metadata["robots"] = { index: true, follow: true };

interface BaseInput {
  title: string;
  description: string;
  canonical: string;
  images?: string[];
  robots?: Metadata["robots"];
  ogType?: "website" | "article";
}

/** Shared shape (canonical, OpenGraph, Twitter, robots) all pages get. */
function baseMetadata({
  title,
  description,
  canonical,
  images,
  robots = INDEXABLE,
  ogType = "website",
}: BaseInput): Metadata {
  const ogImages = (images && images.length ? images : [DEFAULT_OG_IMAGE]).map((url) => ({
    url: absoluteUrl(url),
  }));
  return {
    title,
    description,
    robots,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: absoluteUrl(canonical),
      siteName: SITE_NAME,
      locale: LOCALE,
      type: ogType,
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      site: TWITTER_HANDLE,
      images: ogImages,
    },
  };
}

/** Generic static page (Home, About, legal, …). */
export function generateStaticMetadata(input: {
  title: string;
  description?: string;
  path: string;
  robots?: Metadata["robots"];
}): Metadata {
  return baseMetadata({
    title: input.title,
    description: input.description ?? SITE_TAGLINE,
    canonical: input.path,
    robots: input.robots,
  });
}

/** Product detail page. */
export function generateProductMetadata(product: ProductDetail): Metadata {
  const brand = product.brand ? ` — ${product.brand.name}` : "";
  return baseMetadata({
    title: `${product.title}${brand}`,
    description:
      product.description ??
      `Buy ${product.title} at ${SITE_NAME}. Cash on delivery across Nepal, genuine products.`,
    canonical: `/p/${product.slug}`,
    images: product.images.map((i) => i.url),
  });
}

/** Category (PLP) page — canonical + indexation depend on the filter state. */
export function generateCategoryMetadata(
  category: Pick<CategoryNode, "name" | "description">,
  opts: { basePath: string; page: number; hasActiveFilters: boolean },
): Metadata {
  const { canonical, robots } = categoryCanonical(opts);
  return baseMetadata({
    title: `${category.name} in Nepal`,
    description:
      category.description ??
      `Shop ${category.name} at ${SITE_NAME} — cash on delivery across Nepal, genuine products, fast delivery.`,
    canonical,
    robots,
  });
}

/** Collection (curated) page. */
export function generateCollectionMetadata(input: {
  name: string;
  description?: string;
  slug: string;
}): Metadata {
  return baseMetadata({
    title: `${input.name} | ${SITE_NAME}`,
    description: input.description ?? `${input.name} at ${SITE_NAME}.`,
    canonical: `/collections/${input.slug}`,
  });
}

/** Search results — always noindex (thin/duplicate), follow. */
export function generateSearchMetadata(query: string): Metadata {
  return {
    title: query ? `Search: ${query}` : "Search",
    robots: { index: false, follow: true },
    alternates: { canonical: "/search" },
  };
}
