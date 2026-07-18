# Oren Shop — UI Guidelines

How to *apply* the design system. Tokens live in `DESIGN_SYSTEM.md`; component contracts in `COMPONENT_LIBRARY.md`. These rules are enforced in review and, where possible, by lint.

## Golden rules
1. **Token-only styling.** No hard-coded hex, px font sizes, or magic spacing. Use Tailwind utilities mapped to tokens. (Lint: forbid raw hex in `className`/`style`.)
2. **Mobile-first, always.** Author base styles for the smallest screen; add complexity up at breakpoints. Design and test at 360px first.
3. **Every screen ships four states:** loading (skeleton), empty, error, success/content. A screen without all four is unfinished.
4. **Accessible by default.** Keyboard + screen reader before mouse polish. If it isn't operable without a mouse, it isn't done.
5. **One primary action per view.** The orange CTA is singular; everything else is secondary/ghost.
6. **Server Components by default;** `"use client"` only where interaction requires it.

---

## Accessibility (WCAG 2.1 AA — target: Lighthouse A11y 100)

**Keyboard navigation**
- Every interactive element reachable and operable by keyboard; logical tab order = visual order.
- No keyboard traps (except intentional modal focus traps, which release on close).
- Standard keys honored: Enter/Space activate, Esc closes overlays, arrows within menus/tabs/radios.
- Provide a visible **"Skip to content"** link as the first focusable element.

**Focus states**
- `:focus-visible` only (no focus ring on mouse click, always on keyboard). 2px offset ring in `--ring`, ≥3:1 against adjacent colors.
- Focus never removed (`outline: none` without replacement is banned). On overlay open, move focus in; on close, return it to the trigger.

**ARIA & semantics**
- Prefer native elements (`button`, `a`, `nav`, `main`, `ul`) over ARIA. Use ARIA only to fill gaps.
- Landmarks on every page: `header`, `nav`, `main`, `footer`. One `<h1>` per page; headings never skip levels.
- Dynamic changes announced via live regions (cart count, toasts, async results).
- Icon-only controls have `aria-label`; decorative images `alt=""`/`aria-hidden`.

**Contrast**
- Body text ≥ 4.5:1; large text & UI/icons/borders ≥ 3:1. **Never white on `--primary`** (fails) — use `--primary-foreground` near-black. Status is never color-only: pair with text/icon.

**Touch targets**
- Minimum 44×44px on coarse pointers; ≥8px spacing between adjacent targets.

**Screen readers**
- Test key flows (browse → PDP → add → checkout) with NVDA/VoiceOver. Form errors are programmatically associated and announced. Loading uses `aria-busy`; visually-hidden helper text where visual context isn't enough (e.g., "was Rs X" on sale prices).

**Motion**
- Honor `prefers-reduced-motion`. No content flashing >3×/sec.

---

## Performance (target: Lighthouse Perf 95+, LCP <2s, CLS <0.05, TTFB <300ms)

- **Images:** `next/image` + `sharp`; AVIF/WebP; explicit width/height or aspect-ratio (zero CLS); responsive `sizes`; lazy-load below the fold; priority-load the LCP image (hero/PDP main). Serve product media from R2/CDN.
- **Rendering:** Server Components for data-heavy views; stream with Suspense; keep client bundles lean. `"use client"` is a cost — push it to leaves.
- **JS discipline:** tree-shakeable named imports (Lucide, utils); no moment.js-class heavy deps; **justify every new dependency** in the PR. Code-split heavy client widgets (gallery zoom, charts) with dynamic import.
- **Rerenders:** memoize expensive lists/cards; stable keys; avoid prop-drilling churn; colocate state. Virtualize very long lists/tables.
- **Fonts:** `next/font` self-hosts Inter, `display: swap`, preload, subset Latin. Only 4 weights.
- **Caching:** static/ISR for catalog pages; cache product/category queries; revalidate on write. Avoid client waterfalls.
- **CLS guards:** reserve space for images, skeletons match final dimensions, no layout-shifting late banners.
- **Budgets:** flag any route whose initial client JS or LCP regresses the budget; if a business need requires the hit, note it in the PR (per CTO charter).

---

## Responsive rules
- Breakpoints `sm/md/lg/xl/2xl` = `640/768/1024/1280/1536`. Gutters 16 → 24 → 32–48.
- Content max 1280 (marketing 1440, prose 72ch).
- Product grid 2 → 3 → 4 (→5 at 2xl). Filters: inline rail (≥lg) / drawer (<lg). Nav: full (≥lg) / hamburger (<lg). Checkout: one-step-per-screen (mobile) / two-column with sticky summary (desktop).
- Test matrix: 360, 390, 768, 1024, 1440.

---

## Page Templates (layout specs — not built yet)

**Global shell:** sticky Navbar (logo · nav · search · account · cart) + Footer (links · COD/secure-payment trust · newsletter · locale). Announcement bar optional. `main` landmark, container gutters, dark-mode toggle.

- **Home:** hero (1 priority image, 1 CTA) → category shortcuts → featured/flash-sale carousel → new arrivals grid → trust/USP row → editorial/blog teaser → newsletter. Above-the-fold LCP = hero image.
- **Category / PLP:** breadcrumb → title + result count → [filter rail | product grid] with sort control → pagination/load-more. Filters ↔ URL query. Skeleton grid on load; empty state on no results.
- **Product Details / PDP:** breadcrumb → [Gallery | Buy box: title · rating · **PriceDisplay** · VariantSelector · QuantitySelector · **Add to Cart** · stock/COD/delivery/returns badges] → Accordion (description, specs, shipping) → Reviews → related products. Buy box sticky on desktop; sticky Add-to-Cart bar on mobile. LCP = gallery main image (priority).
- **Cart:** line items (editable qty/remove) | **Cart Summary** (totals, coupon, checkout CTA). Empty state → "Continue shopping". Recommendations below.
- **Checkout:** **Checkout Progress** (Address → Delivery → Payment → Review). Left = current step form, right = sticky order summary (mobile: summary collapsible on top). Payment = COD default + Khalti. Inline validation; single primary action per step.
- **Order Success:** confirmation (order number, ETA) → **Order Timeline** (Placed) → items + totals → COD "pay on delivery"/paid state → next actions (track, continue shopping) → account-creation nudge for guests.
- **Profile / Account:** sidebar (Profile · Orders · Addresses · Wishlist · Settings) + content. Orders list → order detail with Timeline. Address book (Nepal fields, set default).
- **Wishlist:** product grid of saved items with move-to-cart; empty state.
- **Search:** query header + result count → same PLP grid + filters; suggestions/recent when empty; "no results" empty state with suggestions.
- **Admin Dashboard:** collapsible Sidebar + topbar. KPI stat cards (sales, orders, AOV, low-stock) → charts → recent orders DataTable → quick actions. Dense, information-forward (still token-based); RBAC-gated nav.

---

## Content & UX writing
- **Voice:** clear, confident, warm — never pushy. Short labels, sentence case (not Title Case) for UI.
- **Buttons = verbs:** "Add to cart", "Place order", "Apply coupon". Avoid "Submit".
- **Errors:** say what happened + how to fix, in plain language. No codes/blame. ("That coupon expired. Try another?")
- **Empty states:** encouraging + one clear next step.
- **Money:** always `Rs` + grouped thousands, from paisa. Prices tabular.
- **Trust:** surface COD, secure payment, and returns near the buy box and in the footer — trust drives Nepal conversion.

---

## Definition of Done (UI)
A component/page is done when: all four states exist · keyboard + SR verified · contrast checked · responsive at the test matrix · dark mode verified · no raw tokens · no CLS · usage documented.
