import Image from "next/image";
import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Avatar — user/entity image with initials fallback.
 *
 * Purpose: represent a person consistently (account menu, reviews, profile).
 * Falls back to initials when no image is available.
 *
 * Props: src? · name (used for alt + initials) · size (sm|md|lg|xl).
 * A11y: image uses `name` as alt; the initials fallback is decorative when the
 *   name is already announced nearby (still labelled via aria-label).
 */
const SIZES = {
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-lg",
} as const;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  src?: string | null;
  name: string;
  size?: keyof typeof SIZES;
}

const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(
  ({ src, name, size = "md", className, ...props }, ref) => {
    return (
      <span
        ref={ref}
        // With an image, the <img alt> names it; without, the initials span is
        // decorative so the wrapper becomes role="img" with the name.
        {...(src ? {} : { role: "img", "aria-label": name })}
        className={cn(
          "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-muted font-semibold text-muted-foreground",
          SIZES[size],
          className,
        )}
        {...props}
      >
        {src ? (
          <Image src={src} alt={name} fill sizes="64px" className="object-cover" />
        ) : (
          <span aria-hidden="true">{initials(name)}</span>
        )}
      </span>
    );
  },
);
Avatar.displayName = "Avatar";

export { Avatar };
