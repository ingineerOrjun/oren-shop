/** UI-facing product shape for cards/listings. Maps from the DB `Product` in M1. */
export interface ProductSummary {
  id: string;
  slug: string;
  title: string;
  imageUrl: string;
  imageAlt?: string;
  /** Current price in integer paisa. */
  priceInPaisa: number;
  /** Original/compare-at price in paisa, when on sale. */
  compareAtPaisa?: number | null;
  /** Average rating 0–5. */
  rating?: number;
  reviewCount?: number;
  inStock?: boolean;
  /** Units available (drives low-stock messaging). */
  stockCount?: number;
  /** Optional marketing flag, e.g. "New". */
  flag?: string;
}
