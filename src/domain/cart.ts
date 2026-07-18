/**
 * Cart domain — stable types + the single source of truth for cart totals.
 *
 * `CartLine` is the contract the UI depends on; the backend maps its own model
 * (Prisma `CartItem` + `ProductVariant`) to this shape at the boundary, never
 * the other way around. Money is integer paisa. UI components render
 * {@link CartTotals} but never recompute it — they call {@link computeCartTotals}.
 */

import { computeCouponDiscount, type Coupon } from "./coupon";

export interface CartLine {
  id: string;
  productId: string;
  variantId?: string;
  slug: string;
  title: string;
  /** Human variant label, e.g. "Black · M". */
  variantLabel?: string;
  imageUrl: string;
  unitPricePaisa: number;
  quantity: number;
  /** Available stock cap for the quantity stepper. */
  maxQuantity?: number;
}

export interface CartTotals {
  itemCount: number;
  subtotalPaisa: number;
  discountPaisa: number;
  shippingPaisa: number;
  taxPaisa: number;
  totalPaisa: number;
}

export interface CartTotalsOptions {
  coupon?: Coupon | null;
  /** Delivery charge in paisa. COD/free-shipping cases pass 0. */
  shippingPaisa?: number;
  /** Tax rate as a fraction (e.g. 0.13 for 13% VAT). Default 0 until VAT is enabled. */
  taxRate?: number;
}

/** Line total (paisa) for a single cart line. */
export function computeLineTotal(line: CartLine): number {
  return line.unitPricePaisa * line.quantity;
}

/**
 * Compute a full cart breakdown from lines and options. This is THE cart
 * calculation — subtotal → discount → tax (on the discounted amount) →
 * + shipping → total. Every summary component consumes the result.
 */
export function computeCartTotals(
  lines: CartLine[],
  options: CartTotalsOptions = {},
): CartTotals {
  const { coupon, shippingPaisa = 0, taxRate = 0 } = options;

  const itemCount = lines.reduce((n, line) => n + line.quantity, 0);
  const subtotalPaisa = lines.reduce((sum, line) => sum + computeLineTotal(line), 0);
  const discountPaisa = coupon ? computeCouponDiscount(subtotalPaisa, coupon) : 0;
  const taxablePaisa = Math.max(0, subtotalPaisa - discountPaisa);
  const taxPaisa = Math.round(taxablePaisa * taxRate);
  const totalPaisa = taxablePaisa + shippingPaisa + taxPaisa;

  return { itemCount, subtotalPaisa, discountPaisa, shippingPaisa, taxPaisa, totalPaisa };
}
