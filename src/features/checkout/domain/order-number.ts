/**
 * Order number — human-facing, unique-per-order identifier (e.g. ORN-2026-A3F9C1).
 *
 * Pure formatter; the random token is supplied by the repository (which retries
 * on the rare unique-constraint collision). Kept separate from generation so the
 * format is unit-testable without randomness.
 */

/** Format an order number from a year and an (already-random) token. */
export function formatOrderNumber(year: number, token: string): string {
  return `ORN-${year}-${token.toUpperCase()}`;
}
