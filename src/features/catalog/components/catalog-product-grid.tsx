import { ProductCard } from "@/components/ecommerce/product-card";
import { Grid } from "@/components/ui/grid";

import type { ProductListItem } from "../domain/types";

/**
 * CatalogProductGrid — responsive grid of ProductCards.
 *
 * Server component: cards render on the server; only each card's wishlist toggle
 * is a client island, so a full grid ships almost no client JS. The card CTA
 * links to the PDP (variant selection happens there).
 */
export function CatalogProductGrid({ products }: { products: ProductListItem[] }) {
  return (
    <Grid cols={2} md={3} lg={4} gap="lg">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} priority={false} />
      ))}
    </Grid>
  );
}
