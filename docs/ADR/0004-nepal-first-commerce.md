# ADR-0004 — Nepal-first commerce assumptions

- **Status:** Accepted
- **Date:** 2026-07-18

## Context
The launch market is Nepal. Payment behavior, currency, and device mix differ sharply from Western ecommerce defaults: cash-on-delivery dominates, mobile is the primary device, and the local gateway is Khalti/eSewa rather than Stripe.

## Decision
Bake Nepal assumptions into the core:
- **NPR** base currency; **money stored as integers in paisa** (1 NPR = 100 paisa) to avoid float rounding.
- **COD is a first-class payment method** in the order/payment model, not a bolt-on.
- **Khalti** is the launch online gateway; eSewa and PayPal come later.
- **Mobile-first** UI and performance budgets.

## Consequences
- **+** Matches how Nepali customers actually buy → higher conversion and trust.
- **+** Integer money eliminates a whole class of rounding bugs.
- **−** COD introduces fraud/abandonment and reconciliation concerns (see `RISKS.md`).
- **Watch:** COD needs fraud controls (phone/address verification, COD value caps) before scaling.

## Alternatives considered
- **Card-first / Stripe:** poor fit for Nepal; low card penetration. Rejected for launch.
- **Storing money as decimals/floats:** rounding risk in a financial system. Rejected.
