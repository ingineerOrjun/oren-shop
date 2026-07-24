/**
 * Checkout shipping address — the contract captured at checkout and snapshotted
 * onto the immutable `Order` (shipTo* fields). Nepal-native: province / district
 * / municipality / ward + a landmark (couriers navigate by landmark, not
 * postcode). Pure; no Prisma, no React.
 *
 * Distinct from the display-oriented `@/domain/address` (`city`/`area`) — this
 * mirrors the order snapshot exactly so there's a 1:1 mapping at the boundary.
 */

export interface ShippingAddress {
  fullName: string;
  /** Contact email — where the order confirmation + status emails are sent. */
  email: string;
  phone: string;
  province: string;
  district: string;
  municipality: string;
  ward?: string;
  street?: string;
  landmark?: string;
}

/**
 * Normalize a Nepali mobile number to canonical 10-digit form, or null if it
 * isn't a valid mobile number. Accepts optional `+977` / `977` country prefix
 * and spaces/dashes. Valid mobiles are 10 digits starting 96/97/98.
 */
export function normalizeNepaliPhone(input: string): string | null {
  const digits = input.replace(/[\s-]/g, "").replace(/^\+?977/, "");
  return /^9[678]\d{8}$/.test(digits) ? digits : null;
}

/** Whether a string is a valid Nepali mobile number. */
export function isValidNepaliPhone(input: string): boolean {
  return normalizeNepaliPhone(input) !== null;
}

/** One-line address for display/snapshots. Omits empty parts. */
export function formatShippingAddress(a: ShippingAddress): string {
  return [a.street, a.ward && `Ward ${a.ward}`, a.municipality, a.district, a.province]
    .filter(Boolean)
    .join(", ");
}
