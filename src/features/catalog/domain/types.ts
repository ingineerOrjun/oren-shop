/**
 * Catalog domain contracts — the stable shapes the UI and other features depend
 * on. Repositories map Prisma models → these types at the boundary; nothing
 * outside `catalog/server` knows Prisma exists. Money is integer paisa.
 */

export interface CategoryNode {
  id: string;
  slug: string;
  name: string;
  description?: string;
  imageUrl?: string;
  parentId?: string;
  /** Present when the tree is loaded with children. */
  children?: CategoryNode[];
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  logoUrl?: string;
}

export interface CatalogImage {
  url: string;
  alt: string;
}

/** A resolved variant option, e.g. { name: "Size", value: "M" }. */
export interface VariantOption {
  name: string;
  value: string;
}

export interface ProductVariantView {
  id: string;
  sku: string;
  priceInPaisa: number;
  compareAtPaisa?: number;
  options: VariantOption[];
  inStock: boolean;
  availableStock: number;
}

/** Option group for the PDP selector, e.g. { name: "Size", values: ["S","M","L"] }. */
export interface ProductOptionGroup {
  name: string;
  values: string[];
}

/** Compact product for grids/cards/listings (PLP, search, related, home). */
export interface ProductListItem {
  id: string;
  slug: string;
  title: string;
  imageUrl: string;
  imageAlt: string;
  /** Lowest variant price (the "from" price). */
  priceInPaisa: number;
  compareAtPaisa?: number;
  brandName?: string;
  categorySlug?: string;
  rating?: number;
  reviewCount?: number;
  inStock: boolean;
}

/** Full product for the PDP. */
export interface ProductDetail {
  id: string;
  slug: string;
  title: string;
  description?: string;
  brand?: Brand;
  category?: Pick<CategoryNode, "id" | "slug" | "name">;
  images: CatalogImage[];
  options: ProductOptionGroup[];
  variants: ProductVariantView[];
  /** Lowest variant price. */
  priceInPaisa: number;
  compareAtPaisa?: number;
  inStock: boolean;
  rating?: number;
  reviewCount?: number;
}
