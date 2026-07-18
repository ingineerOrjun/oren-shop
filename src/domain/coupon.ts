/**
 * Coupon domain — the single source of truth for discount math.
 *
 * Backend-agnostic: works with mock data, REST, Server Actions, or GraphQL. UI
 * components never compute discounts themselves — they call
 * {@link computeCouponDiscount}. All money is integer paisa.
 */

export type CouponType = "percent" | "fixed";

export interface Coupon {
  code: string;
  type: CouponType;
  /** For `percent`: 0–100. For `fixed`: discount amount in paisa. */
  value: number;
  /** Minimum cart subtotal (paisa) required for the coupon to apply. */
  minSubtotalPaisa?: number;
  /** Cap on the discount amount (paisa), for percent coupons. */
  maxDiscountPaisa?: number;
}

/**
 * Discount (in paisa) a coupon yields against a subtotal. Returns 0 when the
 * coupon doesn't qualify. Never exceeds the subtotal or the coupon's cap.
 */
export function computeCouponDiscount(subtotalPaisa: number, coupon: Coupon): number {
  if (subtotalPaisa <= 0) return 0;
  if (coupon.minSubtotalPaisa && subtotalPaisa < coupon.minSubtotalPaisa) return 0;

  let discount =
    coupon.type === "percent"
      ? Math.round((subtotalPaisa * coupon.value) / 100)
      : coupon.value;

  if (coupon.maxDiscountPaisa != null) {
    discount = Math.min(discount, coupon.maxDiscountPaisa);
  }

  return Math.max(0, Math.min(discount, subtotalPaisa));
}
