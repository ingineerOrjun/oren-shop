"use client";

import * as React from "react";

import { CouponInput } from "@/components/checkout/coupon-input";
import { track } from "@/features/analytics";

/**
 * CouponField — wires the presentational {@link CouponInput} to analytics.
 *
 * Coupon redemption (validation + discount math) lands with the Coupons feature
 * (M5); the discount engine already exists (`computeCouponDiscount`). Until then
 * this captures intent (`coupon_attempted`, code length only — never the raw
 * code) and clearly tells the shopper codes aren't live yet. UI-only by design.
 */
export function CouponField() {
  const [status, setStatus] = React.useState<"idle" | "applying" | "invalid">("idle");

  const onApply = (code: string) => {
    track({ name: "coupon_attempted", code_length: code.length });
    setStatus("invalid");
  };

  return (
    <CouponInput
      status={status}
      error={status === "invalid" ? "Coupon codes aren't available yet — coming soon." : undefined}
      onApply={onApply}
    />
  );
}
