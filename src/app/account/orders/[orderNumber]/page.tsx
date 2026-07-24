import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import * as React from "react";

import { Container } from "@/components/ui/container";
import { TrackEvent } from "@/features/analytics";
import { getGuestOrderDetail } from "@/features/orders";
import { OrderCancelButton } from "@/features/orders/components/order-cancel-button";
import { OrderDetailView } from "@/features/orders/components/order-detail-view";
import { PaymentActions } from "@/features/orders/components/payment-actions";

/**
 * `/account/orders/[orderNumber]` — full order detail for the customer. Access
 * is gated by the order-access cookie (not owned → 404, no enumeration). Also
 * the landing page after a Khalti payment (`?payment=success|failed`). SSR;
 * not indexed.
 */
export const metadata: Metadata = {
  title: "Order details",
  robots: { index: false, follow: false },
};

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ payment?: string }>;
}) {
  const { orderNumber } = await params;
  const { payment: paymentParam } = await searchParams;
  const detail = await getGuestOrderDetail(orderNumber);
  if (!detail) notFound();

  const showSuccess = paymentParam === "success" && detail.payment.status === "paid";
  const showFailed = paymentParam === "failed" && detail.payment.status !== "paid";

  // Choose the page-specific action: pay/cancel a pending gateway payment, else
  // the normal cancel for a still-cancellable committed order.
  const actions = detail.payment.isGatewayPending ? (
    <PaymentActions orderNumber={detail.orderNumber} />
  ) : detail.canCancel ? (
    <OrderCancelButton orderNumber={detail.orderNumber} />
  ) : undefined;

  return (
    <Container asChild className="py-8 md:py-10">
      <main>
        {/* Fire the payment outcome analytics once, from the gateway landing. */}
        {showSuccess && <TrackEvent event={{ name: "payment_completed", method: detail.payment.method }} />}
        {showFailed && <TrackEvent event={{ name: "payment_failed", method: detail.payment.method, reason: "gateway" }} />}

        <Link
          href="/account/orders"
          className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> All orders
        </Link>

        {showSuccess && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-success/30 bg-success/10 p-4 text-sm font-medium">
            <CheckCircle2 className="size-5 text-success" aria-hidden="true" />
            Payment received — your order is confirmed.
          </div>
        )}
        {showFailed && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium">
            <XCircle className="size-5 text-destructive" aria-hidden="true" />
            Payment didn&apos;t go through — this order was cancelled and you weren&apos;t charged.
          </div>
        )}

        <OrderDetailView detail={detail} actions={actions} />
      </main>
    </Container>
  );
}
