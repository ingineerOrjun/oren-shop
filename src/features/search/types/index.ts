import type { ProductListItem } from "@/features/catalog";

/** Search feature contracts (no Prisma imports — client-safe). */

export interface SearchResult {
  items: ProductListItem[];
  total: number;
  page: number;
  perPage: number;
  query: string;
}

export interface SuggestionProduct {
  slug: string;
  title: string;
  imageUrl: string;
  priceInPaisa: number;
}

export interface Suggestions {
  query: string;
  products: SuggestionProduct[];
  categories: { slug: string; name: string }[];
}
