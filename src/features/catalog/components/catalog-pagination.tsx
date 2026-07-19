import { ChevronLeft, ChevronRight } from "lucide-react";
import * as React from "react";

import { TrackedLink } from "@/features/analytics";

import { buildCatalogHref, type CatalogFilterState } from "../lib/url";

/**
 * CatalogPagination — SSR page navigation via real URLs (crawlable, shareable).
 * Server component; a client "Load more" enhancement can layer on later (B6).
 */
export function CatalogPagination({
  basePath,
  state,
  totalPages,
}: {
  basePath: string;
  state: CatalogFilterState;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  const { page } = state;
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  const linkCls =
    "inline-flex h-10 items-center gap-1 rounded-[10px] border border-input px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  // Disabled: a non-interactive span (not a focusable link to page 0/N+1).
  const disabledCls = "inline-flex h-10 items-center gap-1 rounded-[10px] border border-input px-4 text-sm font-medium opacity-50";

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between">
      {hasPrev ? (
        <TrackedLink
          href={buildCatalogHref(basePath, { ...state, page: page - 1 })}
          event={{ name: "pagination_changed", page: page - 1 }}
          className={linkCls}
          rel="prev"
        >
          <ChevronLeft className="size-4" /> Previous
        </TrackedLink>
      ) : (
        <span className={disabledCls} aria-hidden="true">
          <ChevronLeft className="size-4" /> Previous
        </span>
      )}
      <span className="text-sm text-muted-foreground" aria-current="page">
        Page {page} of {totalPages}
      </span>
      {hasNext ? (
        <TrackedLink
          href={buildCatalogHref(basePath, { ...state, page: page + 1 })}
          event={{ name: "pagination_changed", page: page + 1 }}
          className={linkCls}
          rel="next"
        >
          Next <ChevronRight className="size-4" />
        </TrackedLink>
      ) : (
        <span className={disabledCls} aria-hidden="true">
          Next <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
