"use client";

import * as React from "react";

import { AddToCartButton } from "@/components/ecommerce/add-to-cart-button";
import { ProductCard } from "@/components/ecommerce/product-card";
import { ProductGallery } from "@/components/ecommerce/product-gallery";
import { QuantitySelector } from "@/components/ecommerce/quantity-selector";
import type { ProductSummary } from "@/components/ecommerce/types";
import { VariantSelector, type VariantGroup } from "@/components/ecommerce/variant-selector";
import { Grid } from "@/components/ui/grid";
import { toast } from "@/components/ui/toaster";

const products: ProductSummary[] = [
  { id: "1", slug: "earbuds", title: "Wireless Earbuds Pro with Active Noise Cancellation", imageUrl: "https://picsum.photos/seed/earbuds/400/500", priceInPaisa: 499900, compareAtPaisa: 699900, rating: 4.5, reviewCount: 210, inStock: true, flag: "New" },
  { id: "2", slug: "kettle", title: "Electric Kettle 1.8L", imageUrl: "https://picsum.photos/seed/kettle/400/500", priceInPaisa: 249900, rating: 4.2, reviewCount: 88, inStock: true, stockCount: 3 },
  { id: "3", slug: "backpack", title: "Everyday Water-Resistant Backpack", imageUrl: "https://picsum.photos/seed/bag/400/500", priceInPaisa: 359900, compareAtPaisa: 399900, rating: 4.8, reviewCount: 512, inStock: true },
  { id: "4", slug: "lamp", title: "Minimal LED Desk Lamp", imageUrl: "https://picsum.photos/seed/lamp/400/500", priceInPaisa: 189900, rating: 4.0, reviewCount: 34, inStock: false },
];

const galleryImages = [
  { url: "https://picsum.photos/seed/g1/800", alt: "Front view" },
  { url: "https://picsum.photos/seed/g2/800", alt: "Side view" },
  { url: "https://picsum.photos/seed/g3/800", alt: "Detail view" },
];

const variantGroups: VariantGroup[] = [
  { name: "Colour", options: [{ label: "Black", value: "black" }, { label: "White", value: "white" }, { label: "Olive", value: "olive", available: false }] },
  { name: "Size", options: [{ label: "S", value: "s" }, { label: "M", value: "m" }, { label: "L", value: "l" }, { label: "XL", value: "xl" }] },
];

export function EcommerceDemo() {
  const [wishlist, setWishlist] = React.useState<Record<string, boolean>>({});
  const [variant, setVariant] = React.useState<Record<string, string>>({ Colour: "black", Size: "m" });
  const [qty, setQty] = React.useState(1);

  return (
    <div className="flex flex-col gap-10">
      <Grid cols={2} md={3} lg={4} gap="lg">
        {products.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            wishlisted={!!wishlist[p.id]}
            onToggleWishlist={(next) => setWishlist((w) => ({ ...w, [p.id]: next }))}
            onAddToCart={() => {
              toast.success(`Added "${p.title.slice(0, 24)}…" to cart`);
            }}
          />
        ))}
      </Grid>

      <div className="grid gap-8 lg:grid-cols-2">
        <ProductGallery images={galleryImages} priority />
        <div className="flex flex-col gap-6">
          <VariantSelector groups={variantGroups} value={variant} onChange={(n, v) => setVariant((s) => ({ ...s, [n]: v }))} />
          <div className="flex items-center gap-3">
            <QuantitySelector value={qty} onValueChange={setQty} min={1} max={10} />
            <AddToCartButton
              onAddToCart={() => {
                toast.success(`Added ${qty} × ${variant.Colour}/${variant.Size}`);
              }}
              className="flex-1"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
