import { CreditCard, FileText, MapPin, Phone, Truck } from "lucide-react";
import * as React from "react";

import { OrderSummary } from "@/components/checkout/order-summary";
import { StatusBadge } from "@/components/profile/status-badge";
import { Timeline } from "@/components/profile/timeline";
import { Badge } from "@/components/ui/badge";

import type { OrderDetail, OrderPaymentInfo } from "../domain/types";
import { formatOrderDate } from "../lib/format";

/** Payment status → badge label + tone. */
function paymentBadge(payment: OrderPaymentInfo): { label: string; tone: "success" | "warning" | "error" | "info" | "neutral" } {
  switch (payment.status) {
    case "paid":
      return { label: "Paid", tone: "success" };
    case "failed":
      return { label: "Failed", tone: "error" };
    case "cancelled":
      return { label: "Cancelled", tone: "neutral" };
    case "refunded":
      return { label: "Refunded", tone: "warning" };
    default:
      return payment.isGatewayPending
        ? { label: "Awaiting payment", tone: "warning" }
        : { label: "Due on delivery", tone: "info" };
  }
}

/**
 * OrderDetailView — the full order, shared by the customer + admin detail pages.
 * Server component (presentation only): reuses the design-system Timeline,
 * StatusBadge, and OrderSummary. `actions` slots in the page-specific controls
 * (customer cancel / admin status control). `contact` optionally surfaces the
 * customer's email + phone (admin).
 */
export function OrderDetailView({
  detail,
  actions,
  showContact = false,
}: {
  detail: OrderDetail;
  actions?: React.ReactNode;
  showContact?: boolean;
}) {
  const a = detail.shippingAddress;
  const addressLine = [a.street, a.ward && `Ward ${a.ward}`, a.municipality, a.district, a.province]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold tracking-[-0.01em] md:text-2xl">Order {detail.orderNumber}</h1>
          <StatusBadge status={detail.status} />
        </div>
        <span className="text-sm text-muted-foreground">Placed {formatOrderDate(detail.placedAt)}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <section aria-label="Order status" className="rounded-xl border bg-card p-5">
            <h2 className="mb-4 text-sm font-semibold">Status</h2>
            <Timeline steps={detail.timeline} />
          </section>

          {actions && <section aria-label="Order actions">{actions}</section>}
        </div>

        <div className="flex flex-col gap-4">
          <OrderSummary lines={detail.lines} totals={detail.totals} paymentLabel={detail.paymentLabel} />

          <section aria-label="Shipping address" className="rounded-xl border bg-card p-5">
            <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
              <MapPin className="size-4 text-brand-text" aria-hidden="true" /> Shipping to
            </h2>
            <p className="text-sm font-medium">{a.fullName}</p>
            <p className="text-sm text-muted-foreground">{addressLine}</p>
            {a.landmark && <p className="text-xs text-muted-foreground">Near {a.landmark}</p>}
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Phone className="size-3" aria-hidden="true" /> {a.phone}
            </p>
            {showContact && a.email && <p className="text-xs text-muted-foreground">{a.email}</p>}
          </section>

          <section aria-label="Payment" className="rounded-xl border bg-card p-5">
            <h2 className="mb-2 flex items-center justify-between gap-1.5 text-sm font-semibold">
              <span className="flex items-center gap-1.5">
                <CreditCard className="size-4 text-brand-text" aria-hidden="true" /> Payment
              </span>
              <Badge variant={paymentBadge(detail.payment).tone}>{paymentBadge(detail.payment).label}</Badge>
            </h2>
            <p className="text-sm text-muted-foreground">{detail.payment.label}</p>
            {detail.payment.transactionId && (
              <p className="mt-1 text-xs text-muted-foreground">
                Transaction: <span className="font-medium text-foreground tabular-nums">{detail.payment.transactionId}</span>
              </p>
            )}
            {showContact && detail.payment.gatewayRef && (
              <p className="text-xs text-muted-foreground">Gateway ref: {detail.payment.gatewayRef}</p>
            )}
            {detail.payment.paidAt && (
              <p className="text-xs text-muted-foreground">Paid {formatOrderDate(detail.payment.paidAt)}</p>
            )}
          </section>

          <section aria-label="Delivery" className="rounded-xl border bg-card p-5">
            <h2 className="mb-2 flex items-center gap-1.5 text-sm font-semibold">
              <Truck className="size-4 text-brand-text" aria-hidden="true" /> Delivery
            </h2>
            <p className="text-sm text-muted-foreground">{detail.etaLabel}</p>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <FileText className="size-3" aria-hidden="true" /> Tracking &amp; invoice available soon
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
