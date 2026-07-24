import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import * as React from "react";

import { Container } from "@/components/ui/container";
import { requireAdminPage } from "@/features/admin/server/auth";
import { getOrderForAdmin } from "@/features/orders";
import { AdminStatusControl } from "@/features/orders/components/admin-status-control";
import { OrderDetailView } from "@/features/orders/components/order-detail-view";

export const metadata: Metadata = {
  title: "Order · Admin",
  robots: { index: false, follow: false },
};

// Auth-gated + per-request data — never statically cached.
export const dynamic = "force-dynamic";

/** `/admin/orders/[orderNumber]` — admin order detail + status controls. */
export default async function AdminOrderDetailPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  await requireAdminPage();

  const { orderNumber } = await params;
  const detail = await getOrderForAdmin(orderNumber);
  if (!detail) notFound();

  return (
    <Container asChild className="py-8 md:py-10">
      <main>
        <Link
          href="/admin/orders"
          className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> All orders
        </Link>

        <OrderDetailView
          detail={detail}
          showContact
          actions={<AdminStatusControl orderNumber={detail.orderNumber} status={detail.status} />}
        />
      </main>
    </Container>
  );
}
