/**
 * Delivery estimate — Nepal region → ETA (single source of truth).
 *
 * A simple rule table for M1: Kathmandu Valley is fastest; other districts take
 * longer. A courier-API integration can replace this later without changing the
 * PDP UI (it consumes `DeliveryEstimate`).
 */

export interface DeliveryEstimate {
  minDays: number;
  maxDays: number;
  /** Human label, e.g. "Delivery in 2–4 days". */
  label: string;
}

/** Districts inside the Kathmandu Valley (fastest delivery). */
const VALLEY_DISTRICTS = new Set(["kathmandu", "lalitpur", "bhaktapur"]);

/** Estimate delivery for a destination district (case-insensitive). */
export function estimateDelivery(district?: string): DeliveryEstimate {
  const normalized = district?.trim().toLowerCase();
  const inValley = normalized ? VALLEY_DISTRICTS.has(normalized) : false;

  const [minDays, maxDays] = inValley ? [2, 4] : [3, 7];
  return { minDays, maxDays, label: `Delivery in ${minDays}–${maxDays} days` };
}
