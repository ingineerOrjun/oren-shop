import * as React from "react";

import type { PaymentMethod } from "@/domain/payment";
import { cn } from "@/lib/utils";

/**
 * PaymentMethodCard — one selectable payment option.
 *
 * Purpose: choose a payment method (COD, Khalti, …). Renders a native radio for
 * form-friendliness and accessibility; unavailable methods are disabled.
 * Consumes the `PaymentMethod` domain type — payment options live in one place.
 *
 * Props: method · name (radio group) · selected · onSelect. A11y: real
 *   input[type=radio] with a visible label and description; the whole card is
 *   the click target.
 */
export interface PaymentMethodCardProps {
  method: PaymentMethod;
  name: string;
  selected: boolean;
  onSelect?: (id: PaymentMethod["id"]) => void;
  className?: string;
}

export function PaymentMethodCard({ method, name, selected, onSelect, className }: PaymentMethodCardProps) {
  const disabled = !method.available;
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-[10px] border p-4 transition-colors",
        "focus-within:ring-2 focus-within:ring-ring",
        selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-input hover:bg-accent",
        disabled && "cursor-not-allowed opacity-60 hover:bg-transparent",
        className,
      )}
    >
      <input
        type="radio"
        name={name}
        value={method.id}
        checked={selected}
        disabled={disabled}
        onChange={() => onSelect?.(method.id)}
        className="mt-0.5 size-4 accent-[var(--primary)]"
      />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{method.label}</span>
        <span className="text-sm text-muted-foreground">{method.description}</span>
      </span>
    </label>
  );
}
