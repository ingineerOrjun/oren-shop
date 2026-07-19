import { ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CardWishlistButton } from "./card-wishlist-button";
import { DiscountBadge } from "./discount-badge";
import { PriceDisplay } from "./price";
import { Rating } from "./rating";
import type { ProductSummary } from "./types";

/**
 * ProductCard — the atom of every grid, carousel, and recommendation strip.
 *
 * Server component: the media/title/price/rating render on the server; only the
 * wishlist toggle is a client island (CardWishlistButton). The card CTA is a
 * Link to the PDP (variant selection happens there), so grids of cards ship
 * almost no client JS.
 *
 * Props: product · priority (LCP image hint). States: default · hover · out-of-
 *   stock (dimmed, CTA → "View"). A11y: <article>; image alt = title; 4:5 image
 *   with reserved space (no CLS).
 */
export interface ProductCardProps extends React.HTMLAttributes<HTMLDivElement> {
  product: ProductSummary;
  priority?: boolean;
}

const ProductCard = React.forwardRef<HTMLDivElement, ProductCardProps>(
  ({ product, priority, className, ...props }, ref) => {
    const { slug, title, imageUrl, imageAlt, priceInPaisa, compareAtPaisa, rating, reviewCount, inStock = true, flag } = product;
    const href = `/p/${slug}`;

    return (
      <article
        ref={ref}
        data-product-id={product.id}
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

          <CardWishlistButton productId={product.id} className="absolute right-2 top-2" />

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

          {/* CTA is a Link to the PDP (variant selection happens there). Relative
              z so it sits above the title's stretched link. Server-rendered. */}
          <Link
            href={href}
            className={cn(
              buttonVariants({ variant: "primary", size: "sm", fullWidth: true }),
              "relative z-10 mt-1",
            )}
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            {inStock ? "Add to cart" : "View"}
          </Link>
        </div>
      </article>
    );
  },
);
ProductCard.displayName = "ProductCard";

export { ProductCard };
