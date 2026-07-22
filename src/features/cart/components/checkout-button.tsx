"use client";

import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { track } from "@/features/analytics";

import { useCart } from "../client/cart-context";

/**
 * CheckoutButton — the cart's primary CTA. Fires the funnel entry event, closes
 * the mini-cart (if open), and routes to the checkout flow (M2-B2). Disabled
 * when the cart is empty.
 */
export function CheckoutButton({ className }: { className?: string }) {
  const { itemCount, totals, closeCart } = useCart();
  const router = useRouter();
  const disabled = itemCount === 0;

  return (
    <Button
      type="button"
      size="lg"
      fullWidth
      disabled={disabled}
      className={className}
      onClick={() => {
        track({ name: "checkout_started", item_count: itemCount, subtotal_paisa: totals.subtotalPaisa });
        closeCart();
        router.push("/checkout");
      }}
    >
      <Lock aria-hidden="true" />
      Proceed to checkout
    </Button>
  );
}
