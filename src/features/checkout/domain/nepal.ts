/**
 * Nepal geography reference data (pure, static).
 *
 * Nepal's 7 federal provinces, used to constrain the checkout address province
 * field. Districts/municipalities are free-text at launch (couriers navigate by
 * landmark, not postcode) — a full district dataset can back a Select later.
 */

/** The 7 provinces, in official order. */
export const NEPAL_PROVINCES = [
  "Koshi",
  "Madhesh",
  "Bagmati",
  "Gandaki",
  "Lumbini",
  "Karnali",
  "Sudurpashchim",
] as const;

export type NepalProvince = (typeof NEPAL_PROVINCES)[number];

/** Whether a string is one of the 7 provinces. */
export function isNepalProvince(value: string): value is NepalProvince {
  return (NEPAL_PROVINCES as readonly string[]).includes(value);
}
