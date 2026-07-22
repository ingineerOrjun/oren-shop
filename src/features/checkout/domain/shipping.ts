/**
 * Shipping — pure quote logic behind a provider abstraction.
 *
 * A `ShippingProvider` turns a destination into a fee + ETA. The launch provider
 * is a flat rate by zone (Kathmandu Valley vs outside), reusing the catalog's
 * single source of truth for valley membership (`isValleyDistrict`) and ETA
 * (`estimateDelivery`) so shipping and PDP delivery estimates never diverge. A
 * courier-API provider can plug in later without touching callers.
 *
 * Money is integer paisa. No Prisma, no React.
 */

// Deep import of the pure delivery domain (NOT the catalog barrel) so this
// module — used on the client for a shipping preview — never pulls server-only
// repository code into the client bundle.
import { estimateDelivery, isValleyDistrict } from "@/features/catalog/domain/delivery";

export type ShippingZone = "valley" | "outside_valley";

export interface ShippingQuote {
  zone: ShippingZone;
  feePaisa: number;
  /** ETA bounds (from the catalog delivery estimate). */
  minDays: number;
  maxDays: number;
  /** Human label, e.g. "Delivery in 2–4 days". */
  etaLabel: string;
}

/** A destination shipping provider. Implementations must be pure + deterministic. */
export interface ShippingProvider {
  readonly id: string;
  quote(input: { district: string }): ShippingQuote;
}

/** Launch flat rates (paisa) per zone. */
export const SHIPPING_RATES = {
  valley: 10000, // Rs 100
  outside_valley: 15000, // Rs 150
} as const;

/**
 * FlatRateNepalProvider — flat fee per zone. Deliberately simple for launch;
 * a weight/distance or courier-API provider implements the same interface later.
 */
export const flatRateNepalProvider: ShippingProvider = {
  id: "flat-rate-nepal",
  quote({ district }) {
    const zone: ShippingZone = isValleyDistrict(district) ? "valley" : "outside_valley";
    const eta = estimateDelivery(district);
    return {
      zone,
      feePaisa: SHIPPING_RATES[zone],
      minDays: eta.minDays,
      maxDays: eta.maxDays,
      etaLabel: eta.label,
    };
  },
};

/** The active shipping provider (single swap point until multi-provider routing). */
export const shippingProvider: ShippingProvider = flatRateNepalProvider;

/** Convenience: quote shipping for a district via the active provider. */
export function quoteShipping(district: string): ShippingQuote {
  return shippingProvider.quote({ district });
}
