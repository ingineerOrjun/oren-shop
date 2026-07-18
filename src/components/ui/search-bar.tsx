"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

import { cn } from "@/lib/utils";

/** Canonical search results URL for a query (single source of truth). */
export function buildSearchUrl(query: string): string {
  const q = query.trim();
  return q ? `/search?q=${encodeURIComponent(q)}` : "/search";
}

/**
 * SearchBar — product search input.
 *
 * Purpose: the primary way customers find products. A labelled search form with
 * an icon and a clear button; submitting fires `onSearch`.
 *
 * Props: defaultValue, placeholder, onSearch(query), plus native form props.
 * When `onSearch` is omitted it navigates to the canonical /search URL.
 * States: empty · has-text (clear button appears) · focus (ring).
 * A11y: <form role="search"> with a visually-hidden <label>; clear button is
 *   labelled; icon is decorative. Responsive: full-width by default.
 */
export interface SearchBarProps
  extends Omit<React.ComponentPropsWithoutRef<"form">, "onSubmit"> {
  defaultValue?: string;
  placeholder?: string;
  label?: string;
  onSearch?: (query: string) => void;
}

const SearchBar = React.forwardRef<HTMLFormElement, SearchBarProps>(
  (
    { defaultValue = "", placeholder = "Search products", label = "Search products", onSearch, className, ...props },
    ref,
  ) => {
    const [value, setValue] = React.useState(defaultValue);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const inputId = React.useId();
    const router = useRouter();

    return (
      <form
        ref={ref}
        role="search"
        className={cn("relative w-full", className)}
        onSubmit={(e) => {
          e.preventDefault();
          const q = value.trim();
          if (onSearch) onSearch(q);
          else router.push(buildSearchUrl(q));
        }}
        {...props}
      >
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          value={value}
          placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)}
          className="h-10 w-full rounded-[10px] border border-input bg-background pl-9 pr-9 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 md:text-sm [&::-webkit-search-cancel-button]:appearance-none"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setValue("");
              inputRef.current?.focus();
            }}
            className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-4" />
          </button>
        )}
      </form>
    );
  },
);
SearchBar.displayName = "SearchBar";

export { SearchBar };
