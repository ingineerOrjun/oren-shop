import { Heart, User } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { Container } from "@/components/ui/container";
import { CartTrigger } from "@/features/cart/components/cart-trigger";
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
 * Props: navItems, currentPath, brandHref. The cart action ({@link CartTrigger})
 *   shows a live item-count badge from cart context and opens the mini-cart
 *   drawer. A11y: <header> landmark; icon actions are labelled; mobile uses a
 *   focus-trapped drawer (MobileNav).
 * Responsive: desktop shows inline nav + search; < lg shows hamburger + compact search.
 */
export interface HeaderProps {
  navItems: NavItem[];
  currentPath?: string;
  brandHref?: string;
}

function IconAction({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex size-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </Link>
  );
}

export function Header({ navItems, currentPath, brandHref = "/" }: HeaderProps) {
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
            <CartTrigger />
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
