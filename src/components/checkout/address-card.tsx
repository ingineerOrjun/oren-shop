import { Phone } from "lucide-react";
import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { type Address, formatAddress } from "@/domain/address";
import { cn } from "@/lib/utils";

/**
 * AddressCard — display (and optionally select) a saved address.
 *
 * Purpose: show a shipping address with an optional radio selector and an edit
 * action. Consumes the `Address` domain type and `formatAddress` — no local
 * formatting logic.
 *
 * Props: address · selectable · name (radio group) · selected · onSelect · onEdit.
 * A11y: when selectable, a real radio labels the card; edit is a labelled button.
 */
export interface AddressCardProps {
  address: Address;
  selectable?: boolean;
  name?: string;
  selected?: boolean;
  onSelect?: () => void;
  onEdit?: () => void;
  className?: string;
}

export function AddressCard({
  address,
  selectable = false,
  name = "address",
  selected = false,
  onSelect,
  onEdit,
  className,
}: AddressCardProps) {
  const body = (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold">{address.fullName}</span>
        {address.isDefault && <Badge variant="brand">Default</Badge>}
      </div>
      <p className="text-sm text-muted-foreground">{formatAddress(address)}</p>
      {address.landmark && (
        <p className="text-xs text-muted-foreground">Near {address.landmark}</p>
      )}
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Phone className="size-3" aria-hidden="true" />
        {address.phone}
      </p>
    </div>
  );

  const editButton = onEdit && (
    <button
      type="button"
      onClick={onEdit}
      className="shrink-0 rounded-sm text-sm font-medium text-brand-text hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      Edit
    </button>
  );

  if (selectable) {
    return (
      <label
        className={cn(
          "flex cursor-pointer items-start gap-3 rounded-[10px] border p-4 transition-colors focus-within:ring-2 focus-within:ring-ring",
          selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-input hover:bg-accent",
          className,
        )}
      >
        <input
          type="radio"
          name={name}
          checked={selected}
          onChange={() => onSelect?.()}
          className="mt-0.5 size-4 accent-[var(--primary)]"
        />
        {body}
        {editButton}
      </label>
    );
  }

  return (
    <div className={cn("flex items-start gap-3 rounded-[10px] border p-4", className)}>
      {body}
      {editButton}
    </div>
  );
}
