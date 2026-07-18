"use client";

import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

import { buildSearchUrl, SearchBar } from "@/components/ui/search-bar";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { Navigation } from "./navigation";
import type { NavItem } from "./nav-types";

/**
 * MobileNav — slide-in navigation drawer for small screens.
 *
 * Purpose: give phones (the majority of Nepal traffic) full navigation + search
 * behind a hamburger, without cramming the header. Built on the shared Sheet.
 *
 * Props: items, currentPath. States: closed · open (focus-trapped).
 * A11y: Sheet (Radix Dialog) — focus trap, Esc, scroll lock, labelled title.
 *   Only the trigger is rendered < lg.
 */
export interface MobileNavProps {
  items: NavItem[];
  currentPath?: string;
}

export function MobileNav({ items, currentPath }: MobileNavProps) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="inline-flex size-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="gap-6">
        <SheetTitle className="font-bold">
          <span className="text-brand-text">Oren</span> Shop
        </SheetTitle>
        <VisuallyHidden>
          <SheetDescription>Site navigation and search</SheetDescription>
        </VisuallyHidden>

        <SearchBar
          onSearch={(q) => {
            router.push(buildSearchUrl(q));
            setOpen(false);
          }}
        />

        <Navigation
          items={items}
          currentPath={currentPath}
          orientation="vertical"
          label="Mobile"
          onClick={() => setOpen(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
