# ADR-0003 — Marketplace-ready schema, single-vendor UI

- **Status:** Accepted
- **Date:** 2026-07-18

## Context
Oren Shop launches as a single seller but aims to become a multi-vendor marketplace. Retrofitting tenancy into orders, payments, and payouts after launch is one of the most painful migrations possible (touches every financial record).

## Decision
Model vendors from **data-model v1**: sellable/orderable entities carry a `vendorId`, and vendor/payout tables exist. Build **no vendor-facing UI** at launch — a single internal `Vendor` row owns all products.

## Consequences
- **+** Becoming a marketplace later is additive (build UI + onboarding), not a schema migration.
- **+** Order splitting, per-vendor payouts, and commissions have a home from day one.
- **−** Slightly more columns/joins now for capability we aren't using yet.
- **Watch:** don't let unused vendor complexity leak into launch UX; default everything to the house vendor.

## Alternatives considered
- **Pure single-vendor schema:** simplest now, brutal migration later. Rejected.
- **Full marketplace at launch:** large scope before first revenue. Rejected.
