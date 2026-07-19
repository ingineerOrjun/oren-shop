import type { Metadata } from "next";
import * as React from "react";

import { Container } from "@/components/ui/container";
import { productRepository } from "@/features/catalog";
import { CatalogProductGrid } from "@/features/catalog/components/catalog-product-grid";
import { RecentlyViewed } from "@/features/catalog/components/recently-viewed";
import { CartPageContent } from "@/features/cart/components/cart-page-content";

/**
 * `/cart` — the full cart page. The editable cart itself is client-rendered
 * (per-visitor, from context); the surrounding shell (heading, suggested
 * products, recently-viewed) is server-rendered. Not indexed (private, per-user).
 */
export const metadata: Metadata = {
  title: "Your cart",
  description: "Review the items in your Oren Shop cart and proceed to checkout.",
  robots: { index: false, follow: true },
};

export default async function CartPage() {
  // Cross-sell / recovery surface — cheap, cached catalog read.
  const suggested = await productRepository.listNewest({ perPage: 4 });

  return (
    <Container asChild className="py-8 md:py-10">
      <main>
        <h1 className="mb-6 text-2xl font-bold tracking-[-0.01em] md:text-3xl">Your cart</h1>

        <CartPageContent />

        {suggested.items.length > 0 && (
          <section aria-labelledby="suggested-heading" className="mt-16">
            <h2 id="suggested-heading" className="mb-4 text-xl font-bold tracking-[-0.01em]">
              You might also like
            </h2>
            <CatalogProductGrid products={suggested.items} />
          </section>
        )}

        <div className="mt-16">
          <RecentlyViewed />
        </div>
      </main>
    </Container>
  );
}
