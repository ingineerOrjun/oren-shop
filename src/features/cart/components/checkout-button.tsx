"use client";

import { Lock } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { track } from "@/features/analytics";

import { useCart } from "../client/cart-context";

/**
 * CheckoutButton — the cart's primary CTA.
 *
 * The checkout flow (address → payment → order) ships in M2-B2. For now this
 * captures the funnel entry (`checkout_started`) and honestly signals what's
 * coming — it is NOT a fake success and never routes to a dead page. Disabled
 * when the cart is empty.
 */
export function CheckoutButton({ className }: { className?: string }) {
  const { itemCount, totals } = useCart();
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
        toast.info("Secure checkout (COD & Khalti) arrives in the next update.");
      }}
    >
      <Lock aria-hidden="true" />
      Proceed to checkout
    </Button>
  );
}
