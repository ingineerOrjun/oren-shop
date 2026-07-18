import Image from "next/image";
import Link from "next/link";
import * as React from "react";

import { cn } from "@/lib/utils";

import { AddToCartButton } from "./add-to-cart-button";
import { DiscountBadge } from "./discount-badge";
import { PriceDisplay } from "./price";
import { Rating } from "./rating";
import type { ProductSummary } from "./types";
import { WishlistButton } from "./wishlist-button";

/**
 * ProductCard — the atom of every grid, carousel, and recommendation strip.
 *
 * Purpose: present a product with image, wishlist toggle, sale/flag badges,
 * title, rating, price, and add-to-cart — linking to the PDP. The whole media +
 * title is one link; wishlist and add-to-cart are separate controls (never
 * nested inside the link).
 *
 * Props: product · wishlisted · onToggleWishlist · onAddToCart · priority (LCP
 *   image hint). States: default · hover (lift + reveal add) · out-of-stock
 *   (dimmed, add disabled). A11y: <article>; image alt = product title; actions
 *   are labelled buttons. Responsive: fills its grid cell; image is 4:5 with
 *   reserved space (no CLS).
 */
export interface ProductCardProps extends React.HTMLAttributes<HTMLDivElement> {
  product: ProductSummary;
  wishlisted?: boolean;
  onToggleWishlist?: (next: boolean) => void;
  onAddToCart?: () => void | Promise<void>;
  priority?: boolean;
}

const ProductCard = React.forwardRef<HTMLDivElement, ProductCardProps>(
  ({ product, wishlisted = false, onToggleWishlist, onAddToCart, priority, className, ...props }, ref) => {
    const { slug, title, imageUrl, imageAlt, priceInPaisa, compareAtPaisa, rating, reviewCount, inStock = true, flag } = product;
    const href = `/p/${slug}`;

    return (
      <article
        ref={ref}
        className={cn(
          "group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md",
          className,
        )}
        {...props}
      >
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          <Link href={href} className="absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" tabIndex={-1} aria-hidden="true">
            <Image
              src={imageUrl}
              alt={imageAlt ?? title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={priority}
              className={cn(
                "object-cover transition-transform duration-300 group-hover:scale-[1.03]",
                !inStock && "opacity-60",
              )}
            />
          </Link>

          {/* Badges */}
          <div className="pointer-events-none absolute left-2 top-2 flex flex-col gap-1">
            {typeof compareAtPaisa === "number" && (
              <DiscountBadge originalPaisa={compareAtPaisa} currentPaisa={priceInPaisa} />
            )}
            {flag && (
              <span className="w-fit rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold text-white">
                {flag}
              </span>
            )}
          </div>

          <WishlistButton
            active={wishlisted}
            onToggle={onToggleWishlist}
            size="sm"
            className="absolute right-2 top-2"
          />

          {!inStock && (
            <div className="absolute inset-x-0 bottom-0 bg-background/90 py-1.5 text-center text-xs font-semibold text-muted-foreground">
              Sold out
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2 p-3">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">
            <Link href={href} className="rounded-sm outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring">
              {title}
            </Link>
          </h3>

          {typeof rating === "number" && (
            <Rating value={rating} count={reviewCount} size="sm" />
          )}

          <PriceDisplay
            priceInPaisa={priceInPaisa}
            compareAtPaisa={compareAtPaisa}
            size="sm"
            showDiscountPercent
            className="mt-auto"
          />

          {/* Relative z so the button sits above the title's stretched link. */}
          <AddToCartButton
            inStock={inStock}
            onAddToCart={onAddToCart}
            size="sm"
            fullWidth
            className="relative z-10 mt-1"
          />
        </div>
      </article>
    );
  },
);
ProductCard.displayName = "ProductCard";

export { ProductCard };
