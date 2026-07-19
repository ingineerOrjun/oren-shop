import type { ProductVariantView } from "./types";

/**
 * Variant resolution — map an option selection (e.g. {Color:"Black", Size:"M"})
 * to a concrete variant/SKU, and decide which option values are still available
 * given the current partial selection. Pure + instantaneous (runs client-side on
 * every option click). Single source of truth for the PDP buy box.
 */

export type OptionSelection = Record<string, string>;

/** The variant whose options exactly match the selection, if any. */
export function findVariant(
  variants: ProductVariantView[],
  selection: OptionSelection,
): ProductVariantView | undefined {
  return variants.find((v) => v.options.every((o) => selection[o.name] === o.value));
}

/**
 * Whether choosing `value` for `groupName` (keeping the other current
 * selections) yields an in-stock variant. Drives disabling unavailable options
 * so users never hit a dead end.
 */
export function isOptionValueAvailable(
  variants: ProductVariantView[],
  selection: OptionSelection,
  groupName: string,
  value: string,
): boolean {
  return variants.some(
    (v) =>
      v.inStock &&
      v.options.some((o) => o.name === groupName && o.value === value) &&
      v.options.every(
        (o) => o.name === groupName || selection[o.name] == null || selection[o.name] === o.value,
      ),
  );
}

/** Default selection for a product — the options of its first (default) variant. */
export function defaultSelection(variants: ProductVariantView[]): OptionSelection {
  const first = variants[0];
  if (!first) return {};
  return Object.fromEntries(first.options.map((o) => [o.name, o.value]));
}
