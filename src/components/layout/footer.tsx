import { BadgeCheck, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { Container } from "@/components/ui/container";
import { Divider } from "@/components/ui/divider";

import type { FooterSection } from "./nav-types";

/**
 * Footer — global site footer.
 *
 * Purpose: secondary navigation, trust signals (COD, secure payment, returns —
 * key to Nepal conversion), and legal/locale. Trust row is intentionally
 * prominent above the link columns.
 *
 * Props: sections (FooterSection[]). A11y: <footer> landmark; link columns are
 *   labelled lists; trust items are text + decorative icons. Responsive: trust
 *   row wraps; columns stack 1 → 2 → 4.
 */
const TRUST = [
  { icon: Truck, label: "Cash on delivery" },
  { icon: ShieldCheck, label: "Secure payment" },
  { icon: RotateCcw, label: "Easy returns" },
  { icon: BadgeCheck, label: "Genuine products" },
];

export interface FooterProps {
  sections?: FooterSection[];
}

export function Footer({ sections = [] }: FooterProps) {
  const year = 2026; // Server-rendered; keep deterministic (no new Date() during render).

  return (
    <footer className="mt-auto border-t bg-muted/30">
      <Container>
        {/* Trust row */}
        <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 py-6 text-sm font-medium">
          {TRUST.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2">
              <Icon aria-hidden="true" className="size-4 text-brand-text" />
              {label}
            </li>
          ))}
        </ul>

        <Divider />

        {/* Link columns */}
        {sections.length > 0 && (
          <nav
            aria-label="Footer"
            className="grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4"
          >
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="mb-3 text-sm font-semibold">{section.title}</h2>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        )}

        <Divider />

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-2 py-6 text-sm text-muted-foreground sm:flex-row">
          <p>
            <span className="font-semibold text-foreground">
              <span className="text-brand-text">Oren</span> Shop
            </span>{" "}
            © {year}. Made in Nepal.
          </p>
          <p>Prices in NPR (Rs). Cash on delivery available.</p>
        </div>
      </Container>
    </footer>
  );
}
