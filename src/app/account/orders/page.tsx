import { Package } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import * as React from "react";

import { OrderCard } from "@/components/profile/order-card";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import type { OrderSummaryItem } from "@/domain/order";
import { formatOrderDate, getGuestOrderHistory } from "@/features/orders";
import { cn } from "@/lib/utils";

/**
 * `/account/orders` — the customer's order history (this browser's orders, via
 * the order-access cookie). SSR; not indexed (private). Pre-accounts (M3) this
 * is guest-scoped; a signed-in user's full history arrives with auth.
 */
export const metadata: Metadata = {
  title: "Your orders",
  robots: { index: false, follow: false },
};

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { items, total, perPage } = await getGuestOrderHistory({ page });
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <Container asChild className="py-8 md:py-10">
      <main>
        <h1 className="mb-6 text-2xl font-bold tracking-[-0.01em] md:text-3xl">Your orders</h1>

        {items.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No orders yet"
            description="When you place an order it'll show up here."
            action={
              <Link href="/products" className={cn(buttonVariants({ variant: "primary" }))}>
                Start shopping
              </Link>
            }
          />
        ) : (
          <>
            <div className="flex flex-col gap-4">
              {items.map((o) => {
                const summary: OrderSummaryItem = {
                  id: o.orderNumber,
                  orderNumber: o.orderNumber,
                  status: o.status,
                  placedAt: formatOrderDate(o.placedAt),
                  itemCount: o.itemCount,
                  totalPaisa: o.totalPaisa,
                  items: o.thumbnails.map((url) => ({ imageUrl: url, title: "", quantity: 1 })),
                };
                return <OrderCard key={o.orderNumber} order={summary} href={`/account/orders/${o.orderNumber}`} />;
              })}
            </div>

            {totalPages > 1 && (
              <nav aria-label="Pagination" className="mt-6 flex items-center justify-between">
                {page > 1 ? (
                  <Link href={`/account/orders?page=${page - 1}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                    Previous
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                {page < totalPages ? (
                  <Link href={`/account/orders?page=${page + 1}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                    Next
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </>
        )}
      </main>
    </Container>
  );
}
