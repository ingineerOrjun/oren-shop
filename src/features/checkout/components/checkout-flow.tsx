"use client";

import { ArrowLeft, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { CartItem } from "@/components/checkout/cart-item";
import { CheckoutStepper } from "@/components/checkout/checkout-stepper";
import { PaymentMethodCard } from "@/components/checkout/payment-method-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";
import { PAYMENT_METHODS, type PaymentMethodId } from "@/domain/payment";
import { track } from "@/features/analytics";
import { useCart } from "@/features/cart/client/cart-context";
import { formatNPR } from "@/lib/money";
import { cn } from "@/lib/utils";

import type { ShippingAddress } from "../domain/address";
import { quoteShipping } from "../domain/shipping";
import type { ApiResponse, CheckoutOutcome } from "../lib/api-contract";
import { AddressForm } from "./address-form";
import { OrderSummaryAside } from "./order-summary-aside";

const STEPS = ["Review", "Address", "Delivery", "Payment"] as const;

/**
 * CheckoutFlow — the client checkout wizard (Review → Address → Delivery →
 * Payment → order). Cart lines come from cart context (server-authoritative);
 * shipping is previewed with the same pure quote the server uses. Submitting
 * sends only address + method + idempotency key — the server computes all money
 * and returns the created order, then we hard-navigate to its confirmation
 * (fresh cart state). Analytics fire per step.
 */
export function CheckoutFlow({ khaltiSandbox = false }: { khaltiSandbox?: boolean }) {
  const { lines, itemCount, isReady, totals, updateQuantity, removeItem } = useCart();
  const [step, setStep] = React.useState(0);
  const [address, setAddress] = React.useState<ShippingAddress | null>(null);
  const [method, setMethod] = React.useState<PaymentMethodId>("cod");
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // One idempotency key per checkout attempt — reused across retries so a
  // network hiccup can't create a duplicate order. Minted lazily on the client.
  const keyRef = React.useRef<string | null>(null);
  const idempotencyKey = () => (keyRef.current ??= crypto.randomUUID());

  const shipping = address ? quoteShipping(address.district) : undefined;

  const goBack = () => setStep((s) => Math.max(0, s - 1));

  if (!isReady) {
    return <div className="h-64 animate-pulse rounded-xl bg-muted" aria-hidden="true" />;
  }

  if (itemCount === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-16 text-center">
        <h2 className="text-lg font-semibold">Your cart is empty</h2>
        <p className="text-sm text-muted-foreground">Add something before checking out.</p>
        <Link href="/products" className={cn(buttonVariants({ variant: "primary" }))}>
          Browse products
        </Link>
      </div>
    );
  }

  async function placeOrder() {
    if (!address) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address, paymentMethod: method, idempotencyKey: idempotencyKey() }),
      });
      const json = (await res.json()) as ApiResponse<CheckoutOutcome>;

      if (!json.ok) {
        if (json.error.code === "PAYMENT_UNAVAILABLE" || json.error.code === "GATEWAY_ERROR") {
          track({ name: "payment_failed", method, reason: json.error.code });
        } else {
          track({ name: "order_failed", reason: json.error.code });
        }
        setError(json.error.message);
        toast.error(json.error.message);
        return;
      }

      const outcome = json.data;
      const orderNumber = outcome.kind === "confirmed" ? outcome.order.orderNumber : outcome.orderNumber;
      track({
        name: "order_created",
        order_number: orderNumber,
        item_count: totals.itemCount,
        grand_total_paisa: totals.totalPaisa,
        payment_method: method,
      });

      // Gateway (Khalti): redirect to the payment page.
      if (outcome.kind === "redirect") {
        track({ name: "payment_initiated", method, order_number: orderNumber });
        window.location.href = outcome.redirectUrl;
        return;
      }

      // COD: confirmed → hard navigation to the server-rendered confirmation.
      track({ name: "payment_completed", method });
      window.location.href = `/order/${orderNumber}`;
    } catch {
      track({ name: "order_failed", reason: "network" });
      setError("Something went wrong placing your order. Please try again.");
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <CheckoutStepper steps={[...STEPS]} current={step} />

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          {step > 0 && (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex w-fit items-center gap-1 rounded-sm text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="size-4" aria-hidden="true" /> Back
            </button>
          )}

          {/* Step 1 — Review */}
          {step === 0 && (
            <section aria-labelledby="review-heading" className="flex flex-col gap-4">
              <h2 id="review-heading" className="text-lg font-semibold">
                Review your items
              </h2>
              <ul className="divide-y rounded-xl border px-4">
                {lines.map((line) => (
                  <li key={line.variantId ?? line.id}>
                    <CartItem
                      line={line}
                      onQuantityChange={(q) => line.variantId && updateQuantity(line.variantId, q)}
                      onRemove={() => line.variantId && removeItem(line.variantId)}
                    />
                  </li>
                ))}
              </ul>
              <Button size="lg" className="w-full sm:w-auto sm:self-end" onClick={() => setStep(1)}>
                Continue to address
              </Button>
            </section>
          )}

          {/* Step 2 — Address */}
          {step === 1 && (
            <section aria-labelledby="address-heading" className="flex flex-col gap-4">
              <h2 id="address-heading" className="text-lg font-semibold">
                Shipping address
              </h2>
              <AddressForm
                defaultValue={address ?? undefined}
                onComplete={(addr) => {
                  setAddress(addr);
                  track({ name: "address_completed", province: addr.province });
                  setStep(2);
                }}
              />
            </section>
          )}

          {/* Step 3 — Delivery */}
          {step === 2 && shipping && (
            <section aria-labelledby="delivery-heading" className="flex flex-col gap-4">
              <h2 id="delivery-heading" className="text-lg font-semibold">
                Delivery
              </h2>
              <div className="flex items-start gap-3 rounded-[10px] border border-primary bg-primary/5 p-4 ring-1 ring-primary">
                <Truck className="mt-0.5 size-5 text-brand-text" aria-hidden="true" />
                <div className="flex-1">
                  <p className="text-sm font-medium">
                    {shipping.zone === "valley" ? "Kathmandu Valley delivery" : "Nationwide delivery"}
                  </p>
                  <p className="text-sm text-muted-foreground">{shipping.etaLabel}</p>
                </div>
                <span className="text-sm font-semibold tabular-nums">{formatNPR(shipping.feePaisa)}</span>
              </div>
              <Button
                size="lg"
                className="w-full sm:w-auto sm:self-end"
                onClick={() => {
                  track({ name: "shipping_selected", zone: shipping.zone, fee_paisa: shipping.feePaisa });
                  setStep(3);
                }}
              >
                Continue to payment
              </Button>
            </section>
          )}

          {/* Step 4 — Payment */}
          {step === 3 && (
            <section aria-labelledby="payment-heading" className="flex flex-col gap-4">
              <h2 id="payment-heading" className="text-lg font-semibold">
                Payment method
              </h2>
              <div role="radiogroup" aria-label="Payment method" className="flex flex-col gap-2">
                {PAYMENT_METHODS.filter((m) => m.id !== "esewa").map((m) => (
                  <PaymentMethodCard
                    key={m.id}
                    method={m}
                    name="payment"
                    selected={method === m.id}
                    onSelect={(id) => {
                      setMethod(id);
                      track({ name: "payment_selected", method: id });
                    }}
                  />
                ))}
              </div>
              {method === "khalti" && (
                <p className="text-xs text-muted-foreground">
                  You&apos;ll be redirected to Khalti to pay securely, then returned here.
                  {khaltiSandbox && " (Sandbox mode — no real charge.)"}
                </p>
              )}

              {error && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {error}
                </p>
              )}

              <Button size="lg" fullWidth loading={submitting} onClick={placeOrder}>
                <ShieldCheck aria-hidden="true" />
                {method === "khalti" ? "Pay with Khalti" : "Place order"}
              </Button>
              <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                {method === "khalti"
                  ? "Prices confirmed by Oren Shop. Stock held for 15 minutes while you pay."
                  : "By placing your order you agree to pay on delivery. Prices confirmed by Oren Shop."}
              </p>
            </section>
          )}
        </div>

        <OrderSummaryAside lines={lines} shipping={shipping} />
      </div>
    </div>
  );
}
