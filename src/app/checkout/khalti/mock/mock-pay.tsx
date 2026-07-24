"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";

/**
 * MockPay — sandbox-only buttons that record a simulated payment outcome, then
 * navigate to the real verification callback (exactly what Khalti would do).
 */
export function MockPay({ pidx }: { pidx: string }) {
  const [busy, setBusy] = React.useState<"success" | "cancel" | null>(null);

  async function resolve(outcome: "success" | "cancel") {
    setBusy(outcome);
    try {
      await fetch("/api/checkout/khalti/mock/complete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pidx, outcome }),
      });
    } finally {
      // Hand off to the verification callback (server-to-server lookup).
      window.location.href = `/api/checkout/khalti/callback?pidx=${encodeURIComponent(pidx)}`;
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button size="lg" loading={busy === "success"} disabled={busy !== null} onClick={() => resolve("success")}>
        Pay successfully
      </Button>
      <Button variant="outline" size="lg" loading={busy === "cancel"} disabled={busy !== null} onClick={() => resolve("cancel")}>
        Cancel payment
      </Button>
    </div>
  );
}
