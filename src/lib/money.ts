/**
 * Money utilities — Nepal-first.
 *
 * All monetary values are stored and passed as **integer paisa** (1 NPR = 100
 * paisa) to avoid floating-point rounding errors. These helpers convert and
 * format for display. Grouping follows the South-Asian convention (lakh/crore),
 * e.g. `Rs 1,23,456`, matching Nepali expectations.
 *
 * @see docs/DATABASE.md (money = integers in paisa)
 */

const PAISA_PER_RUPEE = 100;

/** Grouping locale for NPR amounts (South-Asian lakh/crore, Latin digits). */
const NPR_LOCALE = "en-IN";

/**
 * Cached formatters. `formatNPR` runs for every price on every list/card, so we
 * reuse the (only two) Intl.NumberFormat instances instead of constructing one
 * per call — cheap now, meaningful across a 40-item grid at scale.
 */
const NUMBER_FORMATTERS = new Map<number, Intl.NumberFormat>();
function numberFormatter(fractionDigits: number): Intl.NumberFormat {
  let formatter = NUMBER_FORMATTERS.get(fractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat(NPR_LOCALE, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    });
    NUMBER_FORMATTERS.set(fractionDigits, formatter);
  }
  return formatter;
}

export interface FormatMoneyOptions {
  /** Currency symbol/prefix. Default `"Rs"`. */
  symbol?: string;
  /** Show paisa decimals: `"auto"` (only when non-zero) · `"always"` · `"never"`. Default `"auto"`. */
  decimals?: "auto" | "always" | "never";
  /** Prefix positive amounts with `+` (useful for deltas/credits). Default `false`. */
  showPlus?: boolean;
}

/**
 * Format integer paisa as a display NPR string.
 *
 * @example
 * formatNPR(129900)                    // "Rs 1,299"
 * formatNPR(129950)                    // "Rs 1,299.50"
 * formatNPR(12345600)                  // "Rs 1,23,456"
 * formatNPR(-5000)                     // "-Rs 50"
 * formatNPR(129900, { decimals: "always" }) // "Rs 1,299.00"
 */
export function formatNPR(paisa: number, options: FormatMoneyOptions = {}): string {
  const { symbol = "Rs", decimals = "auto", showPlus = false } = options;

  const safe = Number.isFinite(paisa) ? Math.round(paisa) : 0;
  const negative = safe < 0;
  const absPaisa = Math.abs(safe);
  const remainder = absPaisa % PAISA_PER_RUPEE;

  const withDecimals = decimals === "always" || (decimals === "auto" && remainder > 0);
  const fractionDigits = withDecimals ? 2 : 0;

  const amount = numberFormatter(fractionDigits).format(absPaisa / PAISA_PER_RUPEE);

  const prefix = negative ? "-" : showPlus && safe > 0 ? "+" : "";
  return `${prefix}${symbol} ${amount}`;
}

/** Convert integer paisa to a rupee number (may be fractional). Prefer keeping paisa in logic. */
export function paisaToRupees(paisa: number): number {
  return paisa / PAISA_PER_RUPEE;
}

/** Convert a rupee amount to integer paisa (rounded). */
export function rupeesToPaisa(rupees: number): number {
  return Math.round(rupees * PAISA_PER_RUPEE);
}

/**
 * Whole-number percent discount from an original (compare-at) to a current price.
 * Returns `0` when there is no positive discount. Never returns a negative value.
 *
 * @example discountPercent(200000, 150000) // 25
 */
export function discountPercent(originalPaisa: number, currentPaisa: number): number {
  if (!Number.isFinite(originalPaisa) || originalPaisa <= 0) return 0;
  if (currentPaisa >= originalPaisa) return 0;
  return Math.round(((originalPaisa - currentPaisa) / originalPaisa) * 100);
}
