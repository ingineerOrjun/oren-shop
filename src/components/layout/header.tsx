import { Heart, ShoppingCart, User } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { Container } from "@/components/ui/container";
import { SearchAutocomplete } from "@/features/search/components/search-autocomplete";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

import { MobileNav } from "./mobile-nav";
import { Navigation } from "./navigation";
import type { NavItem } from "./nav-types";

/**
 * Header — the global site header.
 *
 * Purpose: persistent shell for brand, navigation, search, and account/cart
 * actions. Sticky at the top; collapses to a hamburger + logo + cart on mobile.
 *
 * Props: navItems, currentPath, cartCount, brandHref. States: the cart action
 *   shows a live count badge. A11y: <header> landmark; icon actions are
 *   labelled links; mobile uses a focus-trapped drawer (MobileNav).
 * Responsive: desktop shows inline nav + search; < lg shows hamburger + compact search.
 */
export interface HeaderProps {
  navItems: NavItem[];
  currentPath?: string;
  cartCount?: number;
  brandHref?: string;
}

function IconAction({
  href,
  label,
  children,
  badge,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      aria-label={badge ? `${label} (${badge})` : label}
      className="relative inline-flex size-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
      {badge != null && badge > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-primary-foreground"
        >
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </Link>
  );
}

export function Header({ navItems, currentPath, cartCount = 0, brandHref = "/" }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <Container>
        <div className="flex h-16 items-center gap-3">
          {/* Left: mobile menu + brand */}
          <div className="flex items-center gap-1">
            <MobileNav items={navItems} currentPath={currentPath} />
            <Link
              href={brandHref}
              className="rounded-sm text-xl font-bold tracking-[-0.01em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="text-brand-text">Oren</span> Shop
            </Link>
          </div>

          {/* Center: desktop nav */}
          <div className="ml-2 hidden lg:block">
            <Navigation items={navItems} currentPath={currentPath} />
          </div>

          {/* Right: search + actions */}
          <div className="ml-auto flex items-center gap-1">
            <div className="hidden w-full max-w-xs md:block">
              <SearchAutocomplete />
            </div>
            <IconAction href="/account" label="Account">
              <User className="size-5" />
            </IconAction>
            <IconAction href="/wishlist" label="Wishlist">
              <Heart className="size-5" />
            </IconAction>
            <IconAction href="/cart" label="Cart" badge={cartCount}>
              <ShoppingCart className="size-5" />
            </IconAction>
            <ThemeToggle />
          </div>
        </div>

        {/* Mobile search row */}
        <div className={cn("pb-3 md:hidden")}>
          <SearchAutocomplete />
        </div>
      </Container>
    </header>
  );
}
