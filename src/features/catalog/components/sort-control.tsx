"use client";

import { useRouter } from "next/navigation";
import * as React from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { track } from "@/features/analytics";

import type { ProductSort } from "../validation/schemas";
import { buildCatalogHref, type CatalogFilterState } from "../lib/url";

const OPTIONS: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
];

/** Sort selector — writes `?sort=` to the URL (resets to page 1). */
export function SortControl({ basePath, state }: { basePath: string; state: CatalogFilterState }) {
  const router = useRouter();
  return (
    <Select
      value={state.sort}
      onValueChange={(value) => {
        track({ name: "sort_changed", sort: value });
        router.push(buildCatalogHref(basePath, { ...state, sort: value as ProductSort, page: 1 }));
      }}
    >
      <SelectTrigger aria-label="Sort products" className="w-[180px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {OPTIONS.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
