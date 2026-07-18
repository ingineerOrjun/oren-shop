/**
 * Address domain — stable shipping-address contract (Nepal fields).
 *
 * The backend maps its Prisma `Address` model to this shape. Fields reflect how
 * Nepali addresses work (province/district/municipality + landmark for COD
 * couriers who navigate by landmarks, not postcodes).
 */

export interface Address {
  id?: string;
  fullName: string;
  /** Contact phone (couriers call before COD delivery). */
  phone: string;
  province?: string;
  district: string;
  /** City / municipality. */
  city: string;
  /** Ward / area / tole. */
  area?: string;
  /** Nearby landmark to help the courier find the door. */
  landmark?: string;
  isDefault?: boolean;
}

/** One-line, comma-separated address for compact display. Omits empty parts. */
export function formatAddress(address: Address): string {
  return [address.area, address.city, address.district, address.province]
    .filter(Boolean)
    .join(", ");
}
