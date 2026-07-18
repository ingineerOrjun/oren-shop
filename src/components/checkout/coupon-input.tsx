"use client";

import { Tag, X } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * CouponInput — apply or remove a discount code.
 *
 * Purpose: enter a coupon code and reflect applied/invalid states. Validation
 * and discount math happen in the coupon domain / server — this is presentation
 * plus intent callbacks. Never blocks checkout.
 *
 * Props: appliedCode · status (idle|applying|invalid) · error · onApply · onRemove.
 * A11y: labelled input; errors use aria-describedby + role="alert"; the applied
 *   chip's remove button is labelled.
 */
export interface CouponInputProps {
  appliedCode?: string | null;
  status?: "idle" | "applying" | "invalid";
  error?: string;
  onApply?: (code: string) => void;
  onRemove?: () => void;
  className?: string;
}

export function CouponInput({
  appliedCode,
  status = "idle",
  error,
  onApply,
  onRemove,
  className,
}: CouponInputProps) {
  const [code, setCode] = React.useState("");
  const errorId = React.useId();
  const inputId = React.useId();
  const invalid = status === "invalid";

  if (appliedCode) {
    return (
      <div className={cn("flex items-center justify-between rounded-[10px] border border-success/30 bg-success/10 px-3 py-2", className)}>
        <span className="flex items-center gap-2 text-sm font-medium">
          <Tag className="size-4 text-success" aria-hidden="true" />
          Coupon <span className="font-semibold">{appliedCode}</span> applied
        </span>
        <button
          type="button"
          aria-label={`Remove coupon ${appliedCode}`}
          onClick={onRemove}
          className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <form
      className={cn("flex flex-col gap-1.5", className)}
      onSubmit={(e) => {
        e.preventDefault();
        const trimmed = code.trim();
        if (trimmed) onApply?.(trimmed);
      }}
    >
      <div className="flex gap-2">
        <input
          id={inputId}
          aria-label="Coupon code"
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Coupon code"
          className={cn(
            "h-10 w-full rounded-[10px] border border-input bg-background px-3 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 md:text-sm",
            invalid && "border-destructive",
          )}
        />
        <Button type="submit" variant="secondary" loading={status === "applying"} disabled={!code.trim()}>
          Apply
        </Button>
      </div>
      {invalid && error && (
        <p id={errorId} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
