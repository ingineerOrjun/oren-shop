import type { Metadata } from "next";
import { notFound } from "next/navigation";
import * as React from "react";

import { Container } from "@/components/ui/container";
import { isMockGateway } from "@/features/payment";

import { MockPay } from "./mock-pay";

/**
 * `/checkout/khalti/mock` — the local Khalti SANDBOX pay page. Only exists when
 * the mock gateway is active (no live `KHALTI_SECRET_KEY`); 404s otherwise, so it
 * can never appear in production. Lets a tester simulate a successful or
 * cancelled payment, then hands off to the real verification callback.
 */
export const metadata: Metadata = {
  title: "Khalti (sandbox)",
  robots: { index: false, follow: false },
};

export default async function KhaltiMockPage({ searchParams }: { searchParams: Promise<{ pidx?: string }> }) {
  if (!isMockGateway()) notFound();
  const { pidx } = await searchParams;
  if (!pidx) notFound();

  return (
    <Container asChild className="py-16">
      <main>
        <div className="mx-auto flex max-w-sm flex-col gap-6 rounded-xl border bg-card p-6 text-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-text">Khalti · Sandbox</p>
            <h1 className="mt-1 text-xl font-bold">Simulate your payment</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              No real charge. Choose an outcome to test the flow.
            </p>
          </div>
          <MockPay pidx={pidx} />
        </div>
      </main>
    </Container>
  );
}
