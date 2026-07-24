import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";

import { Container } from "@/components/ui/container";
import { getSessionCart } from "@/features/cart";
import { CheckoutFlow } from "@/features/checkout/components/checkout-flow";
import { isMockGateway } from "@/features/payment";

/**
 * `/checkout` — the checkout flow. Server-guards an empty cart (→ `/cart`); the
 * flow itself is client-rendered from cart context. Private, never indexed.
 */
export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const cart = await getSessionCart();
  if (!cart || cart.lines.length === 0) {
    redirect("/cart");
  }

  return (
    <Container asChild className="py-8 md:py-10">
      <main>
        <h1 className="mb-6 text-2xl font-bold tracking-[-0.01em] md:text-3xl">Checkout</h1>
        <CheckoutFlow khaltiSandbox={isMockGateway()} />
      </main>
    </Container>
  );
}
