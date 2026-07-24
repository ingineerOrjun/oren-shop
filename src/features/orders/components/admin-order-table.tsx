import Link from "next/link";
import * as React from "react";

import { StatusBadge } from "@/components/profile/status-badge";
import { formatNPR } from "@/lib/money";

import type { AdminOrderListItem } from "../domain/types";
import { formatOrderDate } from "../lib/format";

/**
 * AdminOrderTable — the admin orders list. Server component; a scrollable table
 * on desktop, stacked cards on mobile. Each row links to the admin detail.
 */
export function AdminOrderTable({ orders }: { orders: AdminOrderListItem[] }) {
  if (orders.length === 0) {
    return <p className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">No orders match your filters.</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[720px] text-sm">
        <caption className="sr-only">Orders</caption>
        <thead className="border-b bg-muted/40 text-left text-xs uppercase text-muted-foreground">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">Order</th>
            <th scope="col" className="px-4 py-3 font-semibold">Customer</th>
            <th scope="col" className="px-4 py-3 font-semibold">Date</th>
            <th scope="col" className="px-4 py-3 font-semibold">Status</th>
            <th scope="col" className="px-4 py-3 font-semibold">Payment</th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">Total</th>
            <th scope="col" className="px-4 py-3"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {orders.map((o) => (
            <tr key={o.orderNumber} className="hover:bg-accent/40">
              <td className="px-4 py-3 font-medium">{o.orderNumber}</td>
              <td className="px-4 py-3">{o.customerName}</td>
              <td className="px-4 py-3 text-muted-foreground">{formatOrderDate(o.placedAt)}</td>
              <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              <td className="px-4 py-3 text-muted-foreground">{o.paymentLabel}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatNPR(o.totalPaisa)}</td>
              <td className="px-4 py-3 text-right">
                <Link
                  href={`/admin/orders/${o.orderNumber}`}
                  className="rounded-sm font-medium text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  View
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
