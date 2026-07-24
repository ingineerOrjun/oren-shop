"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import type { OrderStatus } from "@/domain/order";
import { type AnalyticsEvent, track } from "@/features/analytics";
// Direct import of the pure state machine (NOT the orders barrel) — keeps
// server-only order code out of this client island's bundle.
import { getBadge, nextStatuses } from "@/features/orders/domain/state-machine";

/** Client-side lifecycle event for a reached status (others: no event). */
function statusEvent(status: OrderStatus, orderNumber: string): AnalyticsEvent | null {
  switch (status) {
    case "confirmed":
      return { name: "order_confirmed", order_number: orderNumber };
    case "shipped":
      return { name: "order_shipped", order_number: orderNumber };
    case "delivered":
      return { name: "order_delivered", order_number: orderNumber };
    case "cancelled":
      return { name: "order_cancelled", order_number: orderNumber };
    default:
      return null;
  }
}

/**
 * AdminStatusControl — one button per legal next status (from the state machine).
 * Posts to the admin status endpoint (server re-validates the transition), fires
 * the lifecycle + email analytics, and refreshes. Terminal orders show nothing.
 */
export function AdminStatusControl({
  orderNumber,
  status,
}: {
  orderNumber: string;
  status: OrderStatus;
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<OrderStatus | null>(null);
  const options = nextStatuses(status);

  async function update(to: OrderStatus) {
    setBusy(to);
    try {
      const res = await fetch(`/api/admin/orders/${orderNumber}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: to }),
      });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message ?? "Couldn't update the order.");
        return;
      }
      const event = statusEvent(to, orderNumber);
      if (event) track(event);
      if (json.data?.emailQueued) track({ name: "email_sent", order_number: orderNumber, email_type: to });
      toast.success(`Order marked ${getBadge(to).label.toLowerCase()}.`);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  if (options.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
        This order is {getBadge(status).label.toLowerCase()} — no further changes.
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card p-4">
      <h2 className="mb-3 text-sm font-semibold">Update status</h2>
      <div className="flex flex-wrap gap-2">
        {options.map((to) => (
          <Button
            key={to}
            variant={to === "cancelled" ? "outline" : "primary"}
            loading={busy === to}
            disabled={busy !== null}
            onClick={() => update(to)}
          >
            {to === "cancelled" ? "Cancel order" : `Mark ${getBadge(to).label.toLowerCase()}`}
          </Button>
        ))}
      </div>
    </div>
  );
}
