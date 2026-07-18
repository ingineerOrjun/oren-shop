"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Menu, X } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";

import { buildSearchUrl, SearchBar } from "@/components/ui/search-bar";
import { cn } from "@/lib/utils";

import { Navigation } from "./navigation";
import type { NavItem } from "./nav-types";

/**
 * MobileNav — slide-in navigation drawer for small screens.
 *
 * Purpose: give phones (the majority of Nepal traffic) full navigation + search
 * behind a hamburger, without cramming the header.
 *
 * Props: items, currentPath, onSearch. States: closed · open (focus-trapped).
 * A11y: Radix Dialog — focus trap, Esc to close, scroll lock, labelled title
 *   (visually hidden), returns focus to the trigger. Only rendered < lg.
 */
export interface MobileNavProps {
  items: NavItem[];
  currentPath?: string;
}

export function MobileNav({ items, currentPath }: MobileNavProps) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="inline-flex size-10 items-center justify-center rounded-md text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <Menu className="size-5" />
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay
          className={cn(
            "fixed inset-0 z-50 bg-black/40 backdrop-blur-sm",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0",
          )}
        />
        <Dialog.Content
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-[85%] max-w-sm flex-col gap-6 bg-background p-5 shadow-xl",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left data-[state=open]:duration-200 data-[state=closed]:duration-150",
          )}
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-lg font-bold tracking-[-0.01em]">
              <span className="text-brand-text">Oren</span> Shop
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close menu"
                className="inline-flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-5" />
              </button>
            </Dialog.Close>
          </div>

          <VisuallyHidden>
            <Dialog.Description>Site navigation and search</Dialog.Description>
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
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
