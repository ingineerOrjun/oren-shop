import { CheckCircle2, MapPin, Phone, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import * as React from "react";

import { OrderSummary } from "@/components/checkout/order-summary";
import { Button, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { formatShippingAddress, getConfirmationForView } from "@/features/checkout";
import { cn } from "@/lib/utils";

/**
 * `/order/[orderNumber]` — order confirmation. Guest access is gated by an
 * httpOnly cookie (the browser must have created the order), so order numbers
 * can't be enumerated. Private, never indexed.
 */
export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getConfirmationForView(orderNumber);
  if (!order) notFound();

  const placedOn = new Date(order.placedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <Container asChild className="py-8 md:py-12">
      <main>
        {/* Success header */}
        <div className="mx-auto mb-8 flex max-w-xl flex-col items-center gap-2 text-center">
          <CheckCircle2 className="size-12 text-success" aria-hidden="true" />
          <h1 className="text-2xl font-bold tracking-[-0.01em] md:text-3xl">Order placed!</h1>
          <p className="text-muted-foreground">
            Thanks — your order{" "}
            <span className="font-semibold text-foreground">{order.orderNumber}</span> is confirmed. We&apos;ll
            call to verify before delivery.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Details */}
          <div className="flex flex-col gap-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <section aria-label="Shipping address" className="rounded-xl border bg-card p-5">
                <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                  <MapPin className="size-4 text-brand-text" aria-hidden="true" /> Shipping to
                </h2>
                <p className="text-sm font-medium">{order.shippingAddress.fullName}</p>
                <p className="text-sm text-muted-foreground">{formatShippingAddress(order.shippingAddress)}</p>
                {order.shippingAddress.landmark && (
                  <p className="text-xs text-muted-foreground">Near {order.shippingAddress.landmark}</p>
                )}
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Phone className="size-3" aria-hidden="true" /> {order.shippingAddress.phone}
                </p>
              </section>

              <section aria-label="Delivery and payment" className="rounded-xl border bg-card p-5">
                <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
                  <Truck className="size-4 text-brand-text" aria-hidden="true" /> Delivery
                </h2>
                <p className="text-sm text-muted-foreground">{order.etaLabel}</p>
                <p className="mt-3 text-sm">
                  <span className="text-muted-foreground">Payment:</span>{" "}
                  <span className="font-medium">{order.paymentLabel}</span>
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Placed:</span> <span className="font-medium">{placedOn}</span>
                </p>
              </section>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/products" className={cn(buttonVariants({ variant: "primary", size: "lg" }))}>
                Continue shopping
              </Link>
              {/* Order history arrives with accounts (M3) — present but not yet active. */}
              <Button variant="outline" size="lg" disabled title="Order history arrives with accounts">
                View my orders
              </Button>
            </div>
          </div>

          {/* Order summary (reuses the design-system component) */}
          <OrderSummary lines={order.lines} totals={order.totals} paymentLabel={order.paymentLabel} />
        </div>
      </main>
    </Container>
  );
}
