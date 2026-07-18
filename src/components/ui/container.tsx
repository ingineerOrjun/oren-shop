import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Container — horizontal layout primitive.
 *
 * Purpose: constrain content to a max width, center it, and apply the design
 * system's responsive page gutters (16 → 24 → 32px). Every page and section
 * width is expressed through this, so max-widths live in one place.
 *
 * Variants (`size`): content (1280px, default) · wide (1440px, marketing/hero)
 *   · prose (72ch, long-form text) · full (100%, edge-to-edge).
 * States: none (structural). A11y: renders a plain <div> by default; use
 * `asChild` to project the width onto a semantic element (e.g. <main>/<section>).
 * Responsive: gutters scale px-4 → md:px-6 → lg:px-8. Mobile-first.
 */
const containerVariants = cva("mx-auto w-full", {
  variants: {
    size: {
      content: "max-w-[1280px] px-4 md:px-6 lg:px-8",
      wide: "max-w-[1440px] px-4 md:px-6 lg:px-8",
      prose: "max-w-[72ch] px-4 md:px-6",
      full: "max-w-full",
    },
  },
  defaultVariants: { size: "content" },
});

export interface ContainerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof containerVariants> {
  /** Render as the child element instead of a <div> (e.g. <Container asChild><main/></Container>). */
  asChild?: boolean;
}

const Container = React.forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "div";
    return (
      <Comp
        ref={ref}
        className={cn(containerVariants({ size }), className)}
        {...props}
      />
    );
  },
);
Container.displayName = "Container";

export { Container, containerVariants };
