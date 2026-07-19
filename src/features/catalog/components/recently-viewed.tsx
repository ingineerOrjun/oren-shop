"use client";

import * as React from "react";

import { TrackedGrid } from "@/features/analytics";

import type { ProductListItem } from "../domain/types";
import { CatalogProductGrid } from "./catalog-product-grid";

const KEY = "oren:recently-viewed";
const MAX = 8;
const EMPTY: ProductListItem[] = [];

// Cache so getSnapshot returns a stable reference (required by useSyncExternalStore).
let cache: { raw: string; value: ProductListItem[] } | null = null;

function readHistory(): ProductListItem[] {
  try {
    const raw = localStorage.getItem(KEY) ?? "[]";
    if (cache && cache.raw === raw) return cache.value;
    const value = JSON.parse(raw) as ProductListItem[];
    cache = { raw, value };
    return value;
  } catch {
    return EMPTY;
  }
}

/**
 * RecentlyViewed — shows previously-viewed products from localStorage, and
 * (on the PDP) records the current product into that history.
 *
 * Reads via useSyncExternalStore (no hydration mismatch, client-only). When
 * `current` is provided it also records it in a write-only effect (PDP usage).
 * Omit `current` for a read-only surface — e.g. the cart page — where nothing
 * should be recorded. Renders nothing until there's history, so there's no
 * layout shift on first visit.
 */
export function RecentlyViewed({ current }: { current?: ProductListItem }) {
  const history = React.useSyncExternalStore(
    () => () => {},
    readHistory,
    () => EMPTY,
  );

  const items = React.useMemo(
    () => history.filter((p) => p.id !== current?.id).slice(0, 4),
    [history, current?.id],
  );

  React.useEffect(() => {
    if (!current) return; // read-only mode: don't record
    const next = [current, ...readHistory().filter((p) => p.id !== current.id)].slice(0, MAX);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      cache = null; // invalidate so a re-read reflects the write
    } catch {
      /* storage unavailable — non-critical */
    }
  }, [current]);

  if (items.length === 0) return null;

  return (
    <section aria-labelledby="recently-viewed-heading">
      <h2 id="recently-viewed-heading" className="mb-4 text-xl font-bold tracking-[-0.01em]">
        Recently viewed
      </h2>
      <TrackedGrid event={{ name: "recently_viewed_clicked" }}>
        <CatalogProductGrid products={items} />
      </TrackedGrid>
    </section>
  );
}
