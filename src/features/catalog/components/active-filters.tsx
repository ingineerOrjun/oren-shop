"use client";

import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

import type { CatalogFacets } from "../types";
import { buildCatalogHref, hasActiveFilters, type CatalogFilterState } from "../lib/url";

/** Removable chips summarizing active filters. Removing one updates the URL. */
export function ActiveFilters({
  basePath,
  state,
  facets,
}: {
  basePath: string;
  state: CatalogFilterState;
  facets: CatalogFacets;
}) {
  const router = useRouter();
  if (!hasActiveFilters(state)) return null;
  const go = (next: CatalogFilterState) => router.push(buildCatalogHref(basePath, { ...next, page: 1 }));
  const nameOf = (slug: string) => facets.brands.find((b) => b.slug === slug)?.name ?? slug;

  const chips: { key: string; label: string; remove: () => void }[] = [
    ...state.brands.map((slug) => ({
      key: `b-${slug}`,
      label: nameOf(slug),
      remove: () => go({ ...state, brands: state.brands.filter((b) => b !== slug) }),
    })),
    ...(state.minPriceRupees != null || state.maxPriceRupees != null
      ? [{
          key: "price",
          label: `Rs ${state.minPriceRupees ?? 0}–${state.maxPriceRupees ?? "∞"}`,
          remove: () => go({ ...state, minPriceRupees: undefined, maxPriceRupees: undefined }),
        }]
      : []),
    ...(state.inStockOnly
      ? [{ key: "stock", label: "In stock", remove: () => go({ ...state, inStockOnly: false }) }]
      : []),
  ];

  return (
    <ul className="flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <li key={c.key}>
          <button
            type="button"
            onClick={c.remove}
            className="inline-flex items-center gap-1 rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`Remove filter ${c.label}`}
          >
            {c.label}
            <X className="size-3" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
