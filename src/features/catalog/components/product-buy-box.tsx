"use client";

import { Truck } from "lucide-react";
import * as React from "react";

import { AddToCartButton } from "@/components/ecommerce/add-to-cart-button";
import { PriceDisplay } from "@/components/ecommerce/price";
import { QuantitySelector } from "@/components/ecommerce/quantity-selector";
import { WishlistButton } from "@/components/ecommerce/wishlist-button";
import { Badge } from "@/components/ui/badge";
import { VariantSelector } from "@/components/ecommerce/variant-selector";
import { track } from "@/features/analytics";
import { useCart } from "@/features/cart/client/cart-context";
import { PAYMENT_METHODS } from "@/domain/payment";

import type { ProductDetail } from "../domain/types";
import { estimateDelivery } from "../domain/delivery";
import {
  defaultSelection,
  findVariant,
  isOptionValueAvailable,
  type OptionSelection,
} from "../domain/variant";

const LOW_STOCK = 5;
const valley = estimateDelivery("kathmandu");
const rest = estimateDelivery("pokhara");

/**
 * ProductBuyBox — reactive commerce panel for the PDP.
 * Variant clicks resolve to a SKU instantly (optimistic); price, stock, and the
 * quantity cap update with no round-trip. Delivery + payment trust sit directly
 * above the CTA to answer "when / how do I pay?" before the click.
 */
export function ProductBuyBox({ product }: { product: ProductDetail }) {
  const { addItem } = useCart();
  const [selection, setSelection] = React.useState<OptionSelection>(() =>
    defaultSelection(product.variants),
  );
  const [qty, setQty] = React.useState(1);

  const selectedVariant = React.useMemo(
    () => findVariant(product.variants, selection),
    [product.variants, selection],
  );

  const groups = React.useMemo(
    () =>
      product.options.map((g) => ({
        name: g.name,
        options: g.values.map((value) => ({
          label: value,
          value,
          available: isOptionValueAvailable(product.variants, selection, g.name, value),
        })),
      })),
    [product.options, product.variants, selection],
  );

  const priceInPaisa = selectedVariant?.priceInPaisa ?? product.priceInPaisa;
  const compareAtPaisa = selectedVariant?.compareAtPaisa ?? product.compareAtPaisa;
  const available = selectedVariant?.availableStock ?? 0;
  const inStock = selectedVariant ? selectedVariant.inStock : product.inStock;
  const [wishlisted, setWishlisted] = React.useState(false);

  // Derive the effective quantity (clamped to the selected variant's stock)
  // instead of syncing via an effect — updates instantly on variant change.
  const maxQty = inStock ? Math.max(1, available) : 1;
  const effectiveQty = Math.min(Math.max(1, qty), maxQty);

  const handleAdd = () => {
    if (!selectedVariant || !inStock) {
      track({ name: "add_to_cart_blocked", product_id: product.id, reason: !inStock ? "out_of_stock" : "no_variant" });
      return;
    }
    track({ name: "add_to_cart_clicked", product_id: product.id, quantity: effectiveQty, source: "pdp" });
    // Human variant label from the current selection, in option order ("Black · M").
    const variantLabel =
      product.options.map((g) => selection[g.name]).filter(Boolean).join(" · ") || undefined;
    // Optimistic add — the cart context reconciles price + stock with the server
    // and opens the mini-cart drawer (its own feedback). Server is authoritative.
    void addItem(
      {
        id: selectedVariant.id,
        productId: product.id,
        variantId: selectedVariant.id,
        slug: product.slug,
        title: product.title,
        variantLabel,
        imageUrl: product.images[0]?.url ?? "",
        unitPricePaisa: priceInPaisa,
        quantity: effectiveQty,
        maxQuantity: available,
      },
      { source: "pdp" },
    );
  };

  return (
    <>
    <div className="flex flex-col gap-5">
      <PriceDisplay priceInPaisa={priceInPaisa} compareAtPaisa={compareAtPaisa} size="lg" showDiscountPercent />

      {/* Stock */}
      <div>
        {!inStock ? (
          <Badge variant="error">Sold out</Badge>
        ) : available <= LOW_STOCK ? (
          <Badge variant="warning">Only {available} left</Badge>
        ) : (
          <Badge variant="success">In stock</Badge>
        )}
      </div>

      {groups.length > 0 && (
        <VariantSelector
          groups={groups}
          value={selection}
          onChange={(name, value) => {
            setSelection((s) => ({ ...s, [name]: value }));
            const available = groups.find((g) => g.name === name)?.options.find((o) => o.value === value)?.available ?? true;
            track({ name: "variant_selected", product_id: product.id, option_name: name, option_value: value, available });
          }}
        />
      )}

      {/* Delivery + payment trust — answer the next questions before the CTA */}
      <div className="rounded-[10px] border bg-muted/30 p-3 text-sm">
        <p className="flex items-center gap-2 font-medium">
          <Truck className="size-4 text-brand-text" aria-hidden="true" />
          {valley.label} in Kathmandu Valley · {rest.minDays}–{rest.maxDays} days elsewhere
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PAYMENT_METHODS.map((m) => (
            <Badge key={m.id} variant={m.available ? "brand" : "neutral"}>
              {m.label}
              {!m.available && " (soon)"}
            </Badge>
          ))}
        </div>
      </div>

      {/* Quantity + CTA */}
      <div className="flex items-center gap-3">
        <QuantitySelector
          value={effectiveQty}
          onValueChange={setQty}
          min={1}
          max={maxQty}
          disabled={!inStock}
          aria-label="Quantity"
        />
        <AddToCartButton inStock={inStock} onAddToCart={handleAdd} size="lg" className="flex-1" />
        <WishlistButton
          active={wishlisted}
          onToggle={(next) => {
            setWishlisted(next);
            track({ name: "wishlist_toggled", product_id: product.id, active: next, source: "pdp" });
          }}
        />
      </div>
    </div>

    {/* Sticky mobile CTA — persistent quick-buy on the dominant device. */}
    <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t bg-background/95 p-3 backdrop-blur lg:hidden">
      <PriceDisplay priceInPaisa={priceInPaisa} compareAtPaisa={compareAtPaisa} size="sm" />
      <AddToCartButton inStock={inStock} onAddToCart={handleAdd} className="flex-1" />
    </div>
    </>
  );
}
