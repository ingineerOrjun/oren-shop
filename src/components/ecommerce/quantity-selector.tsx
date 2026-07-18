"use client";

import { Minus, Plus } from "lucide-react";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * QuantitySelector — stepper for item quantity.
 *
 * Purpose: adjust cart/line quantities within stock bounds. Controlled.
 * Props: value · onValueChange · min (default 1) · max · disabled.
 * A11y: −/+ are labelled buttons that disable at bounds; the field is a
 *   spinbutton (aria-valuemin/max/now) and accepts direct numeric entry.
 */
export interface QuantitySelectorProps {
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}

export function QuantitySelector({
  value,
  onValueChange,
  min = 1,
  max,
  disabled = false,
  className,
  "aria-label": ariaLabel = "Quantity",
}: QuantitySelectorProps) {
  const clamp = React.useCallback(
    (n: number) => {
      let next = Number.isFinite(n) ? Math.round(n) : min;
      next = Math.max(min, next);
      if (typeof max === "number") next = Math.min(max, next);
      return next;
    },
    [min, max],
  );

  const atMin = value <= min;
  const atMax = typeof max === "number" && value >= max;

  return (
    <div
      className={cn(
        "inline-flex h-10 items-center rounded-[10px] border border-input",
        disabled && "opacity-60",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || atMin}
        onClick={() => onValueChange(clamp(value - 1))}
        className="flex size-10 items-center justify-center rounded-l-[10px] text-foreground transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <Minus className="size-4" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        role="spinbutton"
        aria-label={ariaLabel}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        value={value}
        disabled={disabled}
        onChange={(e) => {
          const digits = e.target.value.replace(/[^\d]/g, "");
          if (digits === "") return;
          onValueChange(clamp(Number(digits)));
        }}
        className="h-full w-12 border-x border-input bg-transparent text-center text-sm font-medium tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      />
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || atMax}
        onClick={() => onValueChange(clamp(value + 1))}
        className="flex size-10 items-center justify-center rounded-r-[10px] text-foreground transition-colors hover:bg-accent disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
