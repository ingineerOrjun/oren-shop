/**
 * Payment domain — stable payment-method contract.
 *
 * Nepal-first: Cash on Delivery is a first-class method alongside Khalti (launch
 * gateway). eSewa/PayPal are added here later without touching UI components.
 */

export type PaymentMethodId = "cod" | "khalti" | "esewa";

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  description: string;
  /** Whether the method is currently selectable. */
  available: boolean;
}

/** Prisma `PaymentMethod` enum value → domain id (defaults to COD for safety). */
export function paymentMethodFromPrisma(method: string): PaymentMethodId {
  const map: Record<string, PaymentMethodId> = { COD: "cod", KHALTI: "khalti", ESEWA: "esewa" };
  return map[method] ?? "cod";
}

/** Human label for a payment method id (single source: {@link PAYMENT_METHODS}). */
export function paymentLabel(id: PaymentMethodId): string {
  return PAYMENT_METHODS.find((m) => m.id === id)?.label ?? id;
}

/** Launch payment methods, in display order. */
export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "cod",
    label: "Cash on Delivery",
    description: "Pay with cash when your order arrives.",
    available: true,
  },
  {
    id: "khalti",
    label: "Khalti",
    description: "Pay securely with your Khalti wallet.",
    available: true,
  },
  {
    id: "esewa",
    label: "eSewa",
    description: "Coming soon.",
    available: false,
  },
];
