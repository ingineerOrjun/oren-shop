"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { track } from "@/features/analytics";
import { paisaToRupees } from "@/lib/money";

import type { CatalogFacets } from "../types";
import { buildCatalogHref, hasActiveFilters, type CatalogFilterState } from "../lib/url";

/**
 * CatalogFilters — faceted filter controls for the PLP. Every change writes to
 * the URL (page reset to 1) so filters are shareable and back-safe. Brand and
 * in-stock apply immediately; price applies on submit.
 */
export function CatalogFilters({
  basePath,
  state,
  facets,
}: {
  basePath: string;
  state: CatalogFilterState;
  facets: CatalogFacets;
}) {
  const router = useRouter();
  const go = (next: CatalogFilterState) => router.push(buildCatalogHref(basePath, { ...next, page: 1 }));

  const [min, setMin] = React.useState(state.minPriceRupees?.toString() ?? "");
  const [max, setMax] = React.useState(state.maxPriceRupees?.toString() ?? "");

  const toggleBrand = (slug: string, checked: boolean) => {
    const brands = checked ? [...state.brands, slug] : state.brands.filter((b) => b !== slug);
    track({ name: "filter_applied", filter_type: "brand" });
    go({ ...state, brands });
  };

  return (
    <div className="flex flex-col gap-6">
      {hasActiveFilters(state) && (
        <Button
          variant="ghost"
          size="sm"
          className="w-fit px-2 text-brand-text"
          onClick={() => {
            track({ name: "filters_cleared" });
            go({ sort: state.sort, page: 1, brands: [], inStockOnly: false });
          }}
        >
          Clear all filters
        </Button>
      )}

      {facets.brands.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Brand</legend>
          <div className="flex flex-col gap-2">
            {facets.brands.map((b) => {
              const id = `brand-${b.slug}`;
              return (
                <div key={b.slug} className="flex items-center gap-2">
                  <Checkbox
                    id={id}
                    checked={state.brands.includes(b.slug)}
                    onCheckedChange={(c) => toggleBrand(b.slug, c === true)}
                  />
                  <Label htmlFor={id} className="flex-1 font-normal">
                    {b.name} <span className="text-muted-foreground">({b.count})</span>
                  </Label>
                </div>
              );
            })}
          </div>
        </fieldset>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold">
          Price (Rs {paisaToRupees(facets.priceMinPaisa)}–{paisaToRupees(facets.priceMaxPaisa)})
        </h3>
        <form
          className="flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            track({ name: "filter_applied", filter_type: "price" });
            go({
              ...state,
              minPriceRupees: min ? Number(min) : undefined,
              maxPriceRupees: max ? Number(max) : undefined,
            });
          }}
        >
          <div className="flex-1">
            <Label htmlFor="minPrice" className="sr-only">Minimum price</Label>
            <Input id="minPrice" inputMode="numeric" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} />
          </div>
          <span aria-hidden className="pb-2 text-muted-foreground">–</span>
          <div className="flex-1">
            <Label htmlFor="maxPrice" className="sr-only">Maximum price</Label>
            <Input id="maxPrice" inputMode="numeric" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} />
          </div>
          <Button type="submit" variant="secondary">Go</Button>
        </form>
      </div>

      <div className="flex items-center gap-3">
        <Switch
          id="inStock"
          checked={state.inStockOnly}
          onCheckedChange={(c) => {
            track({ name: "filter_applied", filter_type: "in_stock" });
            go({ ...state, inStockOnly: c });
          }}
        />
        <Label htmlFor="inStock">In stock only</Label>
      </div>
    </div>
  );
}
