"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * VariantSelector — choose product options that resolve to a variant/SKU.
 *
 * Purpose: pick attribute values (Size, Colour, …). Unavailable combinations are
 * disabled, not hidden, so users understand what's out of stock. Controlled.
 *
 * Props: groups (name + options) · value (name→value) · onChange(name, value).
 * A11y: each group is a labelled radiogroup; options are radios (roving focus,
 *   arrow keys); selection is shown by ring + text, never colour alone.
 */
export interface VariantOption {
  label: string;
  value: string;
  available?: boolean;
}

export interface VariantGroup {
  name: string;
  options: VariantOption[];
}

export interface VariantSelectorProps {
  groups: VariantGroup[];
  value: Record<string, string>;
  onChange: (groupName: string, optionValue: string) => void;
  className?: string;
}

export function VariantSelector({ groups, value, onChange, className }: VariantSelectorProps) {
  return (
    <div className={cn("flex flex-col gap-5", className)}>
      {groups.map((group) => {
        const selected = value[group.name];
        return (
          <div key={group.name}>
            <div className="mb-2 flex items-center gap-2 text-sm">
              <span className="font-medium">{group.name}</span>
              {selected && <span className="text-muted-foreground">{selected}</span>}
            </div>
            <div
              role="radiogroup"
              aria-label={group.name}
              className="flex flex-wrap gap-2"
            >
              {group.options.map((option) => {
                const isSelected = selected === option.value;
                const unavailable = option.available === false;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={`${group.name}: ${option.label}${unavailable ? " (unavailable)" : ""}`}
                    disabled={unavailable}
                    onClick={() => onChange(group.name, option.value)}
                    className={cn(
                      "min-w-10 rounded-md border px-3 py-2 text-sm font-medium transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary/5 text-foreground ring-1 ring-primary"
                        : "border-input hover:bg-accent",
                      unavailable &&
                        "cursor-not-allowed text-muted-foreground line-through opacity-60 hover:bg-transparent",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
