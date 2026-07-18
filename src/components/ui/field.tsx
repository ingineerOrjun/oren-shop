import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

import { cn } from "@/lib/utils";

import { Label } from "./label";

/**
 * Field — accessible form-field wrapper (label + control + description + error).
 *
 * Purpose: guarantee correct accessibility wiring for any control without
 * repeating boilerplate. Generates ids and links label→control (htmlFor) and
 * control→description/error (aria-describedby), and flips aria-invalid on error.
 * State-library-agnostic: wrap any single control (Input, Textarea, Select…).
 *
 * Props: label · description · error (string → shows validation message + marks
 *   invalid) · required · children (exactly one control). A11y: error uses
 *   role="alert" so it is announced; required marker is not color-only.
 *
 * @example
 * <Field label="Email" description="We never share it." error={err} required>
 *   <Input type="email" />
 * </Field>
 */
export interface FieldProps {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactElement;
}

const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ label, description, error, required, className, children }, ref) => {
    const id = React.useId();
    const descriptionId = `${id}-description`;
    const errorId = `${id}-error`;
    const hasError = Boolean(error);

    const describedBy =
      [description ? descriptionId : null, hasError ? errorId : null]
        .filter(Boolean)
        .join(" ") || undefined;

    return (
      <div ref={ref} className={cn("flex flex-col gap-1.5", className)}>
        {label && (
          <Label htmlFor={id} required={required}>
            {label}
          </Label>
        )}
        <Slot
          id={id}
          aria-describedby={describedBy}
          aria-invalid={hasError || undefined}
          aria-required={required || undefined}
        >
          {children}
        </Slot>
        {description && (
          <p id={descriptionId} className="text-sm text-muted-foreground">
            {description}
          </p>
        )}
        {hasError && (
          <p id={errorId} role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}
      </div>
    );
  },
);
Field.displayName = "Field";

export { Field };
