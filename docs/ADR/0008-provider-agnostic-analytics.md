# ADR-0008 — Provider-agnostic analytics with RSC-safe tracking

- **Status:** Accepted
- **Date:** 2026-07-19

## Context
M1-B7 introduces product analytics (page/product views, add-to-cart intent, search, filters, wishlist). Two forces shape the design:

1. **No provider is chosen yet.** PostHog is the likely pick (roadmap M6), but we must not couple event call-sites to any SDK — swapping GA4/Segment/RudderStack later must not touch feature code.
2. **The app is server-first.** After M1-B6, product cards, grids, PLP, PDP shells and the Home page are **Server Components**. Analytics is inherently a client concern (`window`, user interaction), so we must fire events from an interactive layer **without** dragging the server-rendered UI back into the client bundle (which would undo the B6 hydration win).

## Decision
A dedicated feature, `src/features/analytics/`, exposing a **single typed API**:

- **One `track(event)` function.** No scattered string event names anywhere in the app — every call passes a member of the `AnalyticsEvent` **discriminated union** (`events.ts`), so names and payload shapes are checked at compile time. `AnalyticsEventName` is derived from the union, never hand-maintained.
- **Adapter pattern for the sink.** `AnalyticsAdapter` (`capture`/`identify?`/`reset?`) is the only integration seam. `setAnalyticsAdapter()` swaps implementations; `AnalyticsProvider` (`provider.tsx`) registers one on mount. For M1 `createAdapter()` returns `undefined`, so `track()` falls back to a **buffer on `window.__OREN_ANALYTICS__`** — no network, no PII, no cookies. This is a real, inspectable no-op sink, not a stub: wiring a provider later is a one-function change.
- **Three RSC-safe emission primitives** so Server Components stay on the server:
  - **`TrackEvent`** — a null-rendering island for **view** events (fires once on mount via a ref guard; `[event]` in deps, no disabled lint rules).
  - **`TrackedLink`** — wraps `next/link`, fires on click then delegates to any original `onClick`.
  - **`TrackedGrid`** — a **single delegated `onClickCapture`** on a wrapper `div`; product cards stay server-rendered and only need a `data-product-id`. On click it resolves the card, computes its `position`, and fires the event. It accepts a **serializable event *seed*** (the event minus `product_id`/`position`) — **never a function** — because functions cannot cross the Server→Client boundary; the client reattaches the click-time fields.

## Consequences
- **+** Call-sites are provider-agnostic and fully typed; a bad event name/shape fails the build.
- **+** Server-rendered catalog UI keeps its B6 hydration profile — only three thin islands hydrate, and `TrackedGrid` adds exactly one listener per grid regardless of card count.
- **+** The default buffer sink makes analytics testable and inspectable today with zero third-party code or privacy surface.
- **−** Buffered events are dropped on unload until a real adapter is wired (acceptable pre-launch; tracked as tech debt).
- **−** `TrackedGrid` reconstructs the union member from a seed with a single typed cast at the boundary (documented, no `any`).

## Alternatives considered
- **Call an SDK (e.g. PostHog) directly at each site:** couples every feature to one vendor and forces those files to be client components. Rejected.
- **One `<TrackEvent>` island per card:** N hydration points per grid and prop bloat. Rejected in favor of one delegated listener.
- **Pass a `buildEvent(id, position)` function into `TrackedGrid`:** cleaner-looking, but functions can't be passed from Server to Client Components — it throws at render. This was caught in browser QA and replaced with the serializable-seed design above.
