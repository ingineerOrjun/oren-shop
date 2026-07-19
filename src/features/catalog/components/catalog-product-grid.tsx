"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

import { ProductCard } from "@/components/ecommerce/product-card";
import { Grid } from "@/components/ui/grid";
import { toast } from "@/components/ui/toaster";

import type { ProductListItem } from "../domain/types";

/**
 * CatalogProductGrid — responsive grid of ProductCards for the PLP.
 *
 * Interim actions until the cart/wishlist/account features land (tracked debt):
 * "add to cart" routes to the PDP to choose options; wishlist prompts sign-in.
 * The whole card links to the PDP for browsing.
 */
export function CatalogProductGrid({ products }: { products: ProductListItem[] }) {
  const router = useRouter();
  return (
    <Grid cols={2} md={3} lg={4} gap="lg">
      {products.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          priority={false}
          onAddToCart={() => router.push(`/p/${p.slug}`)}
          onToggleWishlist={() => toast("Sign in to save items to your wishlist")}
        />
      ))}
    </Grid>
  );
}
