import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Section — vertical rhythm primitive.
 *
 * Purpose: apply consistent top/bottom spacing between major page blocks so
 * every page breathes the same way. Renders a semantic <section> by default;
 * compose with <Container> for width. Vertical spacing lives here in one place.
 *
 * Variants (`spacing`): none · sm · md (default) · lg — mobile-first, scales up
 *   at md. States: none (structural). A11y: semantic <section>; pass
 *   aria-label/aria-labelledby when it should be a navigable landmark, or use
 *   `asChild` to render a different element.
 */
const sectionVariants = cva("", {
  variants: {
    spacing: {
      none: "",
      sm: "py-8 md:py-10",
      md: "py-12 md:py-16",
      lg: "py-16 md:py-24",
    },
  },
  defaultVariants: { spacing: "md" },
});

export interface SectionProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof sectionVariants> {
  asChild?: boolean;
}

const Section = React.forwardRef<HTMLElement, SectionProps>(
  ({ className, spacing, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "section";
    return (
      <Comp
        ref={ref}
        className={cn(sectionVariants({ spacing }), className)}
        {...props}
      />
    );
  },
);
Section.displayName = "Section";

export { Section, sectionVariants };
