# ADR-0006 — Design system foundation

- **Status:** Accepted
- **Date:** 2026-07-18

## Context
Before any customer-facing UI, Oren Shop needs a durable design foundation so every page is visually consistent, accessible, and fast. Reference bar: Apple, Nike, Shopify, Stripe, Vercel, Linear. We must also honor a Nepal-first, mobile-first, conversion-focused, WCAG AA mandate.

## Decision
Adopt **"Quiet Premium Minimalism"**: a neutral (zinc) canvas with a single confident brand accent, generous 8px-grid spacing, medium-soft radius (8–12px), minimal shadows, and fast (120–250ms) purposeful motion.
- **Brand accent:** orange `#F97316` (full scale), reserved for CTAs, active/selected states, and focus rings.
- **Typography:** Inter (variable) via `next/font`; weights 400/500/600/700; tabular numerals for money.
- **Color:** OKLCH tokens with light/dark themes, exposed as CSS variables consumed by Tailwind 4 `@theme`.
- **Primitives:** shadcn/ui (Radix) styled only through tokens. **Icons:** Lucide.
- Documented in `docs/DESIGN_SYSTEM.md`, `docs/UI_GUIDELINES.md`, `docs/COMPONENT_LIBRARY.md`.

## Consequences
- **+** Consistency, accessibility, and speed are structural, not per-page heroics. Token-only styling makes theme/rebrand a config change.
- **+** A single accent keeps the primary action unambiguous — good for conversion.
- **− / Watch:** white-on-orange fails WCAG AA (~2.85:1). **Primary buttons therefore use a near-black label on orange** (~6.6:1); orange-as-text on neutral uses `orange-700` (light) / `orange-400` (dark). This is a deliberate, documented trade-off; the alternative (near-black CTA, orange as pure accent) remains available if brand preference changes.
- **−** Inter over Geist trades a little distinctiveness for maximum legibility and ubiquity (accepted).

## Alternatives considered
- **Neutral-only (Stripe/Linear):** maximally timeless but less brand-distinct and weaker CTA pop. Rejected in favor of the "Oren" orange.
- **Geist / editorial pairing:** more personality; Inter chosen for legibility and lower QA cost.
