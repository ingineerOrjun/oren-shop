"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { track } from "@/features/analytics";

/**
 * OrderCancelButton — customer-side cancel with an inline confirm step.
 * Cancellation is only offered before shipping (the page passes `canCancel`).
 * Posts to the cookie-authorized cancel endpoint, then refreshes the server
 * component so the timeline/status update. Fires `order_cancelled`.
 */
export function OrderCancelButton({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  async function cancel() {
    setBusy(true);
    try {
      const res = await fetch(`/api/orders/${orderNumber}/cancel`, { method: "POST" });
      const json = await res.json();
      if (!json.ok) {
        toast.error(json.error?.message ?? "Couldn't cancel the order.");
        return;
      }
      track({ name: "order_cancelled", order_number: orderNumber });
      toast.success("Your order was cancelled.");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  if (!confirming) {
    return (
      <Button variant="outline" onClick={() => setConfirming(true)}>
        Cancel order
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
      <p className="text-sm font-medium">Cancel this order? Stock will be released and you won&apos;t be charged.</p>
      <div className="flex gap-2">
        <Button variant="destructive" loading={busy} onClick={cancel}>
          Yes, cancel order
        </Button>
        <Button variant="ghost" disabled={busy} onClick={() => setConfirming(false)}>
          Keep order
        </Button>
      </div>
    </div>
  );
}
