import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import * as React from "react";

import { Container } from "@/components/ui/container";
import { getGuestOrderDetail } from "@/features/orders";
import { OrderCancelButton } from "@/features/orders/components/order-cancel-button";
import { OrderDetailView } from "@/features/orders/components/order-detail-view";

/**
 * `/account/orders/[orderNumber]` — full order detail for the customer. Access
 * is gated by the order-access cookie (not owned → 404, no enumeration). SSR;
 * not indexed.
 */
export const metadata: Metadata = {
  title: "Order details",
  robots: { index: false, follow: false },
};

export default async function OrderDetailPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const detail = await getGuestOrderDetail(orderNumber);
  if (!detail) notFound();

  return (
    <Container asChild className="py-8 md:py-10">
      <main>
        <Link
          href="/account/orders"
          className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> All orders
        </Link>

        <OrderDetailView
          detail={detail}
          actions={detail.canCancel ? <OrderCancelButton orderNumber={detail.orderNumber} /> : undefined}
        />
      </main>
    </Container>
  );
}
