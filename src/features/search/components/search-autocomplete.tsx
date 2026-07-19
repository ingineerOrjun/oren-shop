"use client";

import { Clock, Search, TrendingUp, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import * as React from "react";

import { buildSearchUrl } from "@/components/ui/search-bar";
import { track } from "@/features/analytics";
import { formatNPR } from "@/lib/money";
import { cn } from "@/lib/utils";

import type { Suggestions } from "../types";
import { addRecentSearch, getRecentSearches, POPULAR_SEARCHES } from "../lib/recent";

type Item =
  | { kind: "search"; label: string }
  | { kind: "term"; label: string; icon: "recent" | "popular" }
  | { kind: "product"; label: string; href: string; imageUrl: string; priceInPaisa: number }
  | { kind: "category"; label: string; href: string };

/**
 * SearchAutocomplete — instant search with debounced suggestions, recent +
 * popular terms, and full keyboard support. Highest-intent path in the app.
 * A11y: combobox pattern (aria-expanded / aria-activedescendant / listbox).
 */
export function SearchAutocomplete({ className }: { className?: string }) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [suggest, setSuggest] = React.useState<Suggestions | null>(null);
  const [recent, setRecent] = React.useState<string[]>([]);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();

  // Debounced suggestion fetch. Short queries are simply not fetched; the items
  // memo ignores stale suggestions when the query is < 2 chars, so no clearing
  // setState is needed here.
  React.useEffect(() => {
    if (query.trim().length < 2) return;
    const controller = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (json.ok) setSuggest(json.data as Suggestions);
      } catch {
        /* aborted or offline — ignore */
      }
    }, 200);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [query]);

  const items: Item[] = React.useMemo(() => {
    if (query.trim().length >= 2) {
      return [
        { kind: "search", label: `Search for “${query.trim()}”` },
        ...(suggest?.products ?? []).map((p) => ({
          kind: "product" as const,
          label: p.title,
          href: `/p/${p.slug}`,
          imageUrl: p.imageUrl,
          priceInPaisa: p.priceInPaisa,
        })),
        ...(suggest?.categories ?? []).map((c) => ({
          kind: "category" as const,
          label: c.name,
          href: `/c/${c.slug}`,
        })),
      ];
    }
    return [
      ...recent.map((s) => ({ kind: "term" as const, label: s, icon: "recent" as const })),
      ...POPULAR_SEARCHES.map((s) => ({ kind: "term" as const, label: s, icon: "popular" as const })),
    ];
  }, [query, suggest, recent]);

  const runSearch = (term: string) => {
    const q = term.trim();
    if (!q) return;
    addRecentSearch(q);
    setOpen(false);
    router.push(buildSearchUrl(q));
  };

  const activate = (item: Item) => {
    if (item.kind === "search") runSearch(query);
    else if (item.kind === "term") {
      track({ name: "search_suggestion_clicked", query_length: query.trim().length, kind: "term" });
      runSearch(item.label);
    } else {
      track({ name: "search_suggestion_clicked", query_length: query.trim().length, kind: item.kind });
      setOpen(false);
      router.push(item.href);
    }
  };

  const onFocus = () => {
    setRecent(getRecentSearches());
    setOpen(true);
  };

  // Close on outside click.
  React.useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && items[active]) activate(items[active]);
      else runSearch(query);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  };

  const showList = open && items.length > 0;

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
          aria-label="Search products"
          type="search"
          value={query}
          placeholder="Search products"
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={onFocus}
          onKeyDown={onKeyDown}
          className="h-10 w-full rounded-[10px] border border-input bg-background pl-9 pr-9 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 md:text-sm [&::-webkit-search-cancel-button]:appearance-none"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => { setQuery(""); setSuggest(null); }}
            className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-50 mt-1.5 max-h-[70vh] w-full overflow-auto rounded-xl border bg-popover p-1.5 shadow-lg"
        >
          {items.map((item, i) => (
            <li
              key={`${item.kind}-${item.label}-${i}`}
              id={`${listId}-opt-${i}`}
              role="option"
              aria-selected={active === i}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => { e.preventDefault(); activate(item); }}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm",
                active === i ? "bg-accent text-accent-foreground" : "",
              )}
            >
              {item.kind === "product" ? (
                <>
                  <span className="relative size-9 shrink-0 overflow-hidden rounded-md border bg-muted">
                    <Image src={item.imageUrl} alt="" fill sizes="36px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">
                    {formatNPR(item.priceInPaisa)}
                  </span>
                </>
              ) : item.kind === "category" ? (
                <>
                  <Search aria-hidden className="size-4 text-muted-foreground" />
                  <span className="flex-1 truncate">
                    {item.label} <span className="text-xs text-muted-foreground">in Categories</span>
                  </span>
                </>
              ) : item.kind === "term" ? (
                <>
                  {item.icon === "recent" ? (
                    <Clock aria-hidden className="size-4 text-muted-foreground" />
                  ) : (
                    <TrendingUp aria-hidden className="size-4 text-muted-foreground" />
                  )}
                  <span className="flex-1 truncate">{item.label}</span>
                </>
              ) : (
                <>
                  <Search aria-hidden className="size-4 text-brand-text" />
                  <span className="flex-1 truncate font-medium">{item.label}</span>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
