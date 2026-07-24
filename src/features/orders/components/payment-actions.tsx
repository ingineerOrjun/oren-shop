"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { track } from "@/features/analytics";

/**
 * PaymentActions — for an order whose online (Khalti) payment is still pending.
 * "Pay now" starts a fresh gateway session and redirects; "Cancel order" releases
 * the held stock and cancels. Both hit cookie-authorized payment endpoints.
 */
export function PaymentActions({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<"pay" | "cancel" | null>(null);
  const [confirming, setConfirming] = React.useState(false);

  async function pay() {
    setBusy("pay");
    try {
      const res = await fetch(`/api/payments/${orderNumber}/retry`, { method: "POST" });
      const json = await res.json();
      if (!json.ok || !json.data?.redirectUrl) {
        toast.error(json.error?.message ?? "Couldn't start the payment.");
        return;
      }
      track({ name: "payment_initiated", method: "khalti", order_number: orderNumber });
      window.location.href = json.data.redirectUrl;
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function cancel() {
    setBusy("cancel");
    try {
      const res = await fetch(`/api/payments/${orderNumber}/cancel`, { method: "POST" });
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
      setBusy(null);
      setConfirming(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-warning/30 bg-warning/5 p-4">
      <p className="text-sm font-medium">Your payment isn&apos;t complete. Finish paying to confirm your order.</p>
      <div className="flex flex-wrap gap-2">
        <Button size="lg" loading={busy === "pay"} disabled={busy !== null} onClick={pay}>
          Pay now
        </Button>
        {!confirming ? (
          <Button variant="outline" size="lg" disabled={busy !== null} onClick={() => setConfirming(true)}>
            Cancel order
          </Button>
        ) : (
          <Button variant="destructive" size="lg" loading={busy === "cancel"} disabled={busy !== null} onClick={cancel}>
            Confirm cancel
          </Button>
        )}
      </div>
    </div>
  );
}
