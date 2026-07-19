import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

/**
 * EmptyCart — the cart's empty state, with one clear path back to shopping.
 * Presentation only; reuses the shared {@link EmptyState}. `onContinue` lets the
 * drawer close itself before navigating.
 */
export function EmptyCart({ onContinue }: { onContinue?: () => void }) {
  return (
    <EmptyState
      icon={ShoppingBag}
      title="Your cart is empty"
      description="Browse the catalog and add something you love — cash on delivery available across Nepal."
      action={
        <Link href="/products" onClick={onContinue} className={cn(buttonVariants({ variant: "primary" }))}>
          Start shopping
        </Link>
      }
    />
  );
}
