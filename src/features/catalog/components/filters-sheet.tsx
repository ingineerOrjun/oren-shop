"use client";

import { SlidersHorizontal } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { track } from "@/features/analytics";

import { CatalogFilters } from "./catalog-filters";
import type { CatalogFacets } from "../types";
import { type CatalogFilterState } from "../lib/url";

/** Mobile entry point to the filters (bottom-of-header button → left drawer). */
export function FiltersSheet({
  basePath,
  state,
  facets,
  activeCount,
}: {
  basePath: string;
  state: CatalogFilterState;
  facets: CatalogFacets;
  activeCount: number;
}) {
  return (
    <Sheet onOpenChange={(open) => open && track({ name: "mobile_filters_opened" })}>
      <SheetTrigger asChild>
        <Button variant="outline" size="md" className="lg:hidden">
          <SlidersHorizontal className="size-4" />
          Filters
          {activeCount > 0 && (
            <span className="ml-1 rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
              {activeCount}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="overflow-y-auto">
        <SheetTitle>Filters</SheetTitle>
        <CatalogFilters basePath={basePath} state={state} facets={facets} />
      </SheetContent>
    </Sheet>
  );
}
