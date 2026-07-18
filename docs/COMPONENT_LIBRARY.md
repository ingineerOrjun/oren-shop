# Oren Shop — Component Library

The catalog of reusable components that must exist **before** feature pages — the contract each component fulfills when implemented. Tokens come from `DESIGN_SYSTEM.md`; application rules from `UI_GUIDELINES.md`.

## Implementation status
Each built component ships with a colocated `*.test.tsx` (unit + `jest-axe` a11y).

| Batch | Components | Status |
|-------|-----------|--------|
| 1 — Layout | Container · Section · Stack · Grid · Divider | ✅ Done |
| — | Button (built early with the token layer) | ✅ Done |
| 2 — Navigation | Header · Navigation · Mobile Nav · Search Bar · Breadcrumb · Footer | ✅ Done |
| 3 — Forms | Input · Textarea · Label · Field · Select · Checkbox · Radio · Switch | ✅ Done |
| 4 — Feedback | Badge · Alert · Toast · Dialog · Sheet · Tooltip · Skeleton · Spinner · Empty · Error | ✅ Done |
| 5 — Ecommerce | Product Card · Gallery · Price · Rating · Stock/Discount Badge · Qty · Variant · Add-to-Cart · Wishlist | ✅ Done |
| 6 — Checkout | Cart Item · Cart Summary · Coupon · Order Summary · Stepper · Payment Card · Address Card | ✅ Done |
| 7 — Profile | Avatar · Profile Card · Order Card · Timeline · Status Badge | ✅ Done |

**All 7 batches complete** — ~60 reusable components + domain layer (`cart`, `coupon`, `payment`, `address`, `order`, `user`) + libs (`money`). Every component: `cva`/`forwardRef` where apt, token-only, colocated unit + `jest-axe` tests, JSDoc contract.

**Domain layer** (`src/domain/*`) — stable, backend-agnostic contracts + business logic (single source of truth): `cart` (`CartLine`, `computeCartTotals`), `coupon` (`computeCouponDiscount`), `payment` (`PAYMENT_METHODS`), `address` (`formatAddress`). UI components consume these; they never recompute money or couple to Prisma.

## Component Development Rules (the contract every component signs)
Each component, when built, must document and implement:
1. **Purpose** — the one job it does.
2. **Props** — typed, minimal, no leaking internals; sensible defaults.
3. **States** — default · hover · focus-visible · active · disabled · loading · error · empty (where applicable).
4. **Accessibility** — role/semantics, keyboard model, ARIA, focus management, contrast.
5. **Variants** — visual/size options via a single `variant`/`size` API (cva), never forks.
6. **Responsive behavior** — mobile-first; how it reflows across breakpoints.
7. **Error handling** — how it behaves with missing/invalid data.
8. **Usage examples** — do/don't.

**Foundational rules:** Server Component by default; add `"use client"` only for interactivity. Compose Radix/shadcn primitives (don't reinvent accessible behavior). Style only via tokens. Forward `ref` and spread `...props` on the root. Keyboard-operable and screen-reader-labeled from the first commit.

---

## Layer 1 — Primitives (build first)

### Button
- **Purpose:** trigger an action.
- **Variants:** `primary` (orange fill, near-black label) · `secondary` (neutral) · `outline` · `ghost` · `destructive` · `link`. **Sizes:** `sm 36 · md 40 · lg 44 · icon 40`. Optional `leftIcon/rightIcon`, `loading`, `fullWidth`, `asChild`.
- **States:** hover (bg shift + −1px lift) · focus-visible (2px offset ring) · active (pressed) · disabled (60% opacity, no pointer) · loading (spinner + `aria-busy`, label retained for width).
- **A11y:** real `<button>` (or `<a>` via `asChild`); icon-only requires `aria-label`; disabled communicated, not just visual.
- **Responsive:** `fullWidth` on mobile CTAs; min 44px touch height for primary.

### Icon Button
Square button wrapping one Lucide icon. Requires `aria-label` + tooltip. Sizes 36/40/44. Used for close, wishlist toggle, quantity ±.

### Input / Textarea
- **Purpose:** free-text entry. **Props:** `type`, `size sm|md`, `invalid`, `leftIcon`, `prefix/suffix`, `disabled`.
- **States:** rest (`--input` border) · focus (ring) · invalid (`--destructive` border + message) · disabled.
- **A11y:** always paired with `<Label htmlFor>`; error via `aria-invalid` + `aria-describedby`. 16px font min on mobile (prevents iOS zoom).

### Label · Field · FormMessage
Field wrapper composes Label + control + hint + error, wiring `id`/`aria-describedby` automatically. Required marked with `*` + `aria-required`.

### Select / Combobox
Radix Select for short lists; Combobox (searchable) for long (e.g., district picker). Full keyboard nav, typeahead, `aria-activedescendant`. Mobile: native-feel full-width sheet option.

### Checkbox · Radio · Switch · Slider
Radix-based. Visible focus, label click-target, 44px hit area. Switch for on/off settings; Slider for price-range filter (dual-thumb, ARIA valuetext in NPR).

### Badge
Small status/label pill. **Variants:** `neutral · brand · success · warning · error · info · outline`. Non-interactive; if it conveys status, include text (not color alone).

### Avatar
Image with initials fallback + skeleton while loading. Sizes 24/32/40/48. `alt` required.

### Tooltip
Hover/focus hint on delay. Never the *only* source of essential info. Dismissible with Esc; touch devices get tap-to-reveal.

### Dropdown Menu / Popover
Radix. Focus trap while open, arrow-key nav, Esc to close, return focus to trigger. Popover for filters/rich content; Menu for actions.

### Dialog / Modal · Sheet / Drawer
- **Dialog:** centered, `xl` radius, `xl` shadow, overlay fade + content scale. Focus trapped; Esc + overlay-click close; `role="dialog" aria-modal`; labelled by title.
- **Sheet/Drawer:** side panel (right = cart, left = mobile filters/nav). Slide 240ms. Same focus rules. Body scroll locked.

### Tabs · Accordion
Radix. Roving tabindex; Accordion for PDP details/FAQ and mobile filter groups.

### Toast (Notifications)
Transient feedback (top-right desktop / top mobile). **Variants:** success/error/info/warning. Auto-dismiss (≥5s, pause on hover), manual close, `role="status"`/`aria-live="polite"` (assertive for errors). Never the only place a critical error appears.

### Tooltip/Skeleton/Spinner (loading family)
- **Skeleton:** shape-matched shimmer placeholder for any async block (cards, text lines, images). Prevents CLS by reserving exact dimensions.
- **Spinner:** inline/button loading; `aria-label="Loading"`.

### Empty State
Icon + heading + subtext + optional CTA. Used for empty cart/wishlist/search/orders. Encouraging, action-oriented copy.

### Error State
Inline (form/section) and full-page (500/404) variants. Explains what happened + a recovery action (retry/back). Never a dead end.

### Pagination · Breadcrumb
- **Pagination:** page numbers + prev/next; `aria-current="page"`; or "Load more"/infinite-scroll variant for PLP (with an accessible "Load more" fallback).
- **Breadcrumb:** `<nav aria-label="Breadcrumb">` ordered list; last item `aria-current`; truncates on mobile.

### Table · DataTable
Semantic `<table>` with `<th scope>`; sortable headers (`aria-sort`), sticky header, row selection, pagination. Mobile: reflow to stacked cards or horizontal scroll with pinned first column. (Admin-facing.)

### Card
Generic surface: `--card` bg, `lg` radius, `sm` shadow, optional header/media/footer slots. Hover lift only when interactive (whole-card link).

### Navbar · Footer · Sidebar
- **Navbar:** sticky, logo + primary nav + search + account + cart; condenses to hamburger + logo + cart on mobile. Hairline shadow on scroll.
- **Sidebar:** admin nav (collapsible) and PLP filter rail (becomes a drawer on mobile).
- **Footer:** links, payment/COD trust marks, newsletter, locale.

### Search Bar
Input + icon + keyboard shortcut hint; opens a Command palette / suggestions popover (recent, suggested products, categories). Debounced; `role="combobox"` + `aria-expanded`; results announced.

---

## Layer 2 — Ecommerce Components (build after primitives)

### Product Card
- **Purpose:** the atom of every grid/carousel.
- **Anatomy:** image (4:5, lazy, `sharp`-optimized, skeleton reserved) · wishlist toggle (top-right) · optional badges (Sale/New/Low stock) · title (2-line clamp) · **PriceDisplay** · rating · quick "Add to cart" (hover on desktop, always-visible button on mobile).
- **States:** default · hover (lift sm→md, reveal quick-add) · loading (skeleton) · out-of-stock (dimmed image + "Sold out", add disabled).
- **A11y:** whole card is one link to PDP; wishlist/add are separate buttons (not nested `<a>`); image `alt` = product title.
- **Responsive:** 2→3→4(→5) per grid; touch shows persistent add button.

### Price Display
- **Purpose:** render money consistently. Formats **paisa → NPR** (`Rs 1,299`), tabular-nums.
- **Variants:** single · discounted (current `--foreground` bold + original struck `--muted-foreground` + optional % badge) · range ("Rs 1,299 – 1,899" for variant spread) · "From" prefix.
- **A11y:** discounted announces "Now Rs X, was Rs Y" via visually-hidden text.

### Rating
Stars (fractional fill) + numeric average + count. Read-only (display) and interactive (review form) modes. Interactive = radio group, keyboard-settable, `aria-label="Rate N of 5"`.

### Product Grid
Responsive grid wrapper for Product Cards with consistent gaps, skeleton grid while loading, empty state, and "Load more"/infinite scroll. Maintains scroll position on back-nav.

### Product Gallery
- **Purpose:** PDP media viewer. Main image + thumbnail rail (vertical desktop / horizontal or dots mobile), zoom on hover/pinch, swipe on touch, video support.
- **A11y:** thumbnails are a `tablist`/listbox controlling the main image; arrow-key navigable; each image `alt`. Reserves aspect ratio (no CLS).

### Variant Selector
- **Purpose:** choose attribute-based options (Size, Color, …) → resolves to a variant/SKU.
- **Behavior:** swatches (color) / segmented buttons (size); disables/greys unavailable combinations; updates price, stock, gallery on change. Unselected required option blocks Add-to-Cart with inline hint.
- **A11y:** `radiogroup` per option, labelled; selected state not by color alone (ring/check); announces stock on change.

### Add to Cart
Primary CTA button + optional inline Quantity Selector. States: idle · adding (spinner) · success (brief check, then opens Cart Drawer) · disabled (no variant / out of stock, with reason). Never silently fails; errors → toast + inline.

### Quantity Selector
− / value / + with min/max (stock-capped), direct numeric entry, disabled bounds. `aria-label`ed buttons; input `role="spinbutton"` with min/max/now. Debounced updates.

### Reviews
List (sorted/filterable, verified-purchase badge, helpful vote, rating histogram) + write-review form (Rating + title + body, auth-gated, one per product). Pagination/load-more. Empty state invites first review.

### Coupon Input
Field + Apply button inside Cart Summary. States: applying · applied (chip with remove, discount reflected) · invalid (inline error: expired/min-not-met/ineligible). Never blocks checkout; clear messaging.

### Cart Summary
Line items (thumb, title, variant, qty, line total) · subtotal · discount · shipping · **tax (0% until VAT enabled)** · grand total (paisa-accurate) · Coupon Input · primary Checkout CTA · trust/COD note. Sticky on desktop, collapsible on mobile checkout.

### Cart Drawer
Right-side Sheet showing cart contents, inline qty edit/remove, subtotal, "View cart"/"Checkout". Opens on add-to-cart. Empty state with "Continue shopping".

### Checkout Progress (Stepper)
Steps: Address → Delivery → Payment (COD/Khalti) → Review. Shows current/complete/upcoming; back-navigation to completed steps; validates before advancing. `aria-current="step"`; linear on mobile (one step per screen), horizontal on desktop.

### Order Timeline
Vertical status trail: Placed → Confirmed → Processing → Shipped → Delivered (+ Cancelled/Refunded branches). Current highlighted; timestamps; COD "Pay on delivery" marker. Read-only, `aria-label` per node.

### Supporting ecommerce bits
- **Filters panel** — faceted (category, price range slider, brand, rating, attributes); reflects in URL query; drawer on mobile; "clear all"; result count live.
- **Sort control** — Select (relevance/price/newest/rating).
- **Wishlist toggle** — heart button with optimistic state + auth gate.
- **Trust badges** — COD, secure payment, return policy row.

---

## Build order (after doc approval)
Primitives (Button → Inputs/Form → overlays → feedback) → Layout (Navbar/Footer/Container) → Ecommerce (Product Card → Price/Rating → Grid/Gallery/Variant → Cart/Checkout). Each lands with states, a11y, and a usage example before it's considered done.
