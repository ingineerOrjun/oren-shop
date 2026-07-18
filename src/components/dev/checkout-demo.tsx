"use client";

import * as React from "react";

import { AddressCard } from "@/components/checkout/address-card";
import { CartItem } from "@/components/checkout/cart-item";
import { CartSummary } from "@/components/checkout/cart-summary";
import { CheckoutStepper } from "@/components/checkout/checkout-stepper";
import { CouponInput } from "@/components/checkout/coupon-input";
import { PaymentMethodCard } from "@/components/checkout/payment-method-card";
import { toast } from "@/components/ui/toaster";
import type { Address } from "@/domain/address";
import { computeCartTotals, type CartLine } from "@/domain/cart";
import type { Coupon } from "@/domain/coupon";
import { PAYMENT_METHODS, type PaymentMethodId } from "@/domain/payment";

const INITIAL_LINES: CartLine[] = [
  { id: "l1", productId: "p1", slug: "earbuds", title: "Wireless Earbuds Pro", variantLabel: "Black", imageUrl: "https://picsum.photos/seed/earbuds/80", unitPricePaisa: 499900, quantity: 1, maxQuantity: 5 },
  { id: "l2", productId: "p2", slug: "backpack", title: "Everyday Backpack", variantLabel: "Olive · 20L", imageUrl: "https://picsum.photos/seed/bag/80", unitPricePaisa: 359900, quantity: 2, maxQuantity: 8 },
];

const DASHAIN: Coupon = { code: "DASHAIN10", type: "percent", value: 10 };

export function CheckoutDemo() {
  const [lines, setLines] = React.useState(INITIAL_LINES);
  const [coupon, setCoupon] = React.useState<Coupon | null>(null);
  const [couponStatus, setCouponStatus] = React.useState<"idle" | "applying" | "invalid">("idle");
  const [payment, setPayment] = React.useState<PaymentMethodId>("cod");
  const [address, setAddress] = React.useState("a1");

  const totals = computeCartTotals(lines, { coupon });

  const address1: Address = { id: "a1", fullName: "Aarav Sharma", phone: "98xxxxxxxx", area: "Baneshwor", city: "Kathmandu", district: "Kathmandu", province: "Bagmati", landmark: "City Hall", isDefault: true };

  return (
    <div className="flex flex-col gap-8">
      <CheckoutStepper steps={["Address", "Delivery", "Payment", "Review"]} current={2} />

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <div className="divide-y rounded-xl border px-4">
            {lines.map((line) => (
              <CartItem
                key={line.id}
                line={line}
                onQuantityChange={(q) =>
                  setLines((ls) => ls.map((l) => (l.id === line.id ? { ...l, quantity: q } : l)))
                }
                onRemove={() => setLines((ls) => ls.filter((l) => l.id !== line.id))}
              />
            ))}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Delivery address</h3>
            <AddressCard
              address={address1}
              selectable
              selected={address === "a1"}
              onSelect={() => setAddress("a1")}
              onEdit={() => toast("Edit address")}
            />
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold">Payment method</h3>
            <div role="radiogroup" aria-label="Payment method" className="flex flex-col gap-2">
              {PAYMENT_METHODS.map((m) => (
                <PaymentMethodCard key={m.id} method={m} name="payment" selected={payment === m.id} onSelect={setPayment} />
              ))}
            </div>
          </div>
        </div>

        <CartSummary
          totals={totals}
          onCheckout={() => toast.success("Order placed — pay on delivery")}
          checkoutLabel="Place order"
        >
          <CouponInput
            appliedCode={coupon?.code ?? null}
            status={couponStatus}
            error={couponStatus === "invalid" ? "That coupon isn't valid." : undefined}
            onApply={(code) => {
              if (code.toUpperCase() === "DASHAIN10") {
                setCoupon(DASHAIN);
                setCouponStatus("idle");
              } else {
                setCouponStatus("invalid");
              }
            }}
            onRemove={() => {
              setCoupon(null);
              setCouponStatus("idle");
            }}
          />
        </CartSummary>
      </div>
    </div>
  );
}
