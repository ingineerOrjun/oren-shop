/**
 * Mappers — Prisma rows → catalog domain types (the boundary).
 *
 * Pure functions with explicit input shapes so they're unit-testable without a
 * DB and so Prisma types never leak past `server/`. Repositories select exactly
 * these fields and pass the rows here.
 */

import { availableStock, isInStock, isProductInStock } from "@/features/inventory";

import type {
  Brand,
  CategoryNode,
  ProductDetail,
  ProductListItem,
  ProductVariantView,
} from "../domain/types";
import { lowestVariantPrice } from "../domain/pricing";

const PLACEHOLDER_IMAGE = "/placeholder-product.svg";

// ── Input row shapes (subset of the Prisma models the repos select) ──────────
interface VariantRow {
  priceInPaisa: number;
  compareAtPriceInPaisa: number | null;
  stockOnHand: number;
  stockReserved: number;
}

interface DetailVariantRow extends VariantRow {
  id: string;
  sku: string;
  optionValues: { optionValue: { value: string; option: { name: string } } }[];
}

export interface ProductListRow {
  id: string;
  slug: string;
  title: string;
  brand: { name: string } | null;
  category: { slug: string } | null;
  images: { url: string; alt: string | null }[];
  variants: VariantRow[];
}

export interface ProductDetailRow {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  brand: { id: string; slug: string; name: string; logoUrl: string | null } | null;
  category: { id: string; slug: string; name: string } | null;
  images: { url: string; alt: string | null }[];
  options: { name: string; values: { value: string }[] }[];
  variants: DetailVariantRow[];
}

export interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  parentId: string | null;
  children?: CategoryRow[];
}

export interface BrandRow {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
}

// ── Mappers ──────────────────────────────────────────────────────────────────
export function toProductListItem(row: ProductListRow): ProductListItem {
  const price = lowestVariantPrice(
    row.variants.map((v) => ({
      priceInPaisa: v.priceInPaisa,
      compareAtPaisa: v.compareAtPriceInPaisa ?? undefined,
    })),
  );
  const firstImage = row.images[0];

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    imageUrl: firstImage?.url ?? PLACEHOLDER_IMAGE,
    imageAlt: firstImage?.alt ?? row.title,
    priceInPaisa: price.priceInPaisa,
    compareAtPaisa: price.compareAtPaisa,
    brandName: row.brand?.name,
    categorySlug: row.category?.slug,
    inStock: isProductInStock(row.variants),
  };
}

function toVariantView(v: DetailVariantRow): ProductVariantView {
  return {
    id: v.id,
    sku: v.sku,
    priceInPaisa: v.priceInPaisa,
    compareAtPaisa:
      v.compareAtPriceInPaisa && v.compareAtPriceInPaisa > v.priceInPaisa
        ? v.compareAtPriceInPaisa
        : undefined,
    options: v.optionValues.map((ov) => ({
      name: ov.optionValue.option.name,
      value: ov.optionValue.value,
    })),
    inStock: isInStock(v),
    availableStock: availableStock(v),
  };
}

export function toProductDetail(row: ProductDetailRow): ProductDetail {
  const price = lowestVariantPrice(
    row.variants.map((v) => ({
      priceInPaisa: v.priceInPaisa,
      compareAtPaisa: v.compareAtPriceInPaisa ?? undefined,
    })),
  );

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description ?? undefined,
    brand: row.brand
      ? { id: row.brand.id, slug: row.brand.slug, name: row.brand.name, logoUrl: row.brand.logoUrl ?? undefined }
      : undefined,
    category: row.category ?? undefined,
    images: row.images.map((img) => ({ url: img.url, alt: img.alt ?? row.title })),
    options: row.options.map((o) => ({ name: o.name, values: o.values.map((val) => val.value) })),
    variants: row.variants.map(toVariantView),
    priceInPaisa: price.priceInPaisa,
    compareAtPaisa: price.compareAtPaisa,
    inStock: isProductInStock(row.variants),
  };
}

export function toCategoryNode(row: CategoryRow): CategoryNode {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description ?? undefined,
    imageUrl: row.imageUrl ?? undefined,
    parentId: row.parentId ?? undefined,
    children: row.children?.map(toCategoryNode),
  };
}

export function toBrand(row: BrandRow): Brand {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    logoUrl: row.logoUrl ?? undefined,
  };
}
