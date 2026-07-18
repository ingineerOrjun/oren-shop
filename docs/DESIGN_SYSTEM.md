# Oren Shop — Design System (Foundations & Tokens)

The token layer every page inherits. Values here are the single source of truth; `UI_GUIDELINES.md` covers how to apply them and `COMPONENT_LIBRARY.md` covers component contracts.

**Direction:** Quiet Premium Minimalism (Apple × Linear × Shopify). Neutral canvas, one confident brand accent, generous space, restrained motion. Mobile-first, WCAG 2.1 AA, dark-mode native.

**Implementation target:** Tailwind CSS 4 (CSS-first `@theme`), CSS variables in OKLCH, shadcn/ui primitives, `next/font` (Inter). Tokens below are authored as CSS variables and consumed as Tailwind utilities.

---

## 1. Design Principles

**Visual philosophy — "content is the interface."** The product is the hero. Chrome recedes: neutral surfaces, hairline borders, minimal shadows. Color is *earned* — the orange accent appears only where we want the eye (primary action, active state, focus, sale). A screen should read in one glance: one primary action, clear hierarchy, nothing decorative competing with product imagery.

**Spacing philosophy — rhythm over density.** An 8px grid (with a 4px half-step) creates predictable vertical rhythm. Whitespace is a feature, not waste; it signals premium. Related things sit close, unrelated things sit far — proximity does the grouping so borders don't have to.

**Typography philosophy — one family, disciplined scale.** Inter only, differentiated by size and weight rather than many fonts. Tight tracking on large headings for a modern, confident feel; comfortable line-height on body for readability. Prices use tabular numerals so they never jitter.

**Component philosophy — composable, headless-first, accessible by default.** Build on unstyled accessible primitives (Radix via shadcn/ui); style with tokens only (no hard-coded hex). Every component ships all states (default/hover/focus/active/disabled/loading/error) and is responsive and keyboard-operable from day one. Variants over forks.

**Motion philosophy — subtle, fast, purposeful.** Motion communicates cause/effect and spatial relationships, never decoration. 120–250ms, ease-out on enter. If an animation doesn't help the user understand a change, it's cut. Always honor `prefers-reduced-motion`.

---

## 2. Color System

Authored in OKLCH for perceptual uniformity and reliable contrast. Hex shown for reference.

### Brand scale (orange) — identity anchor `#F97316` = `brand-500`
| Step | Hex | Use |
|------|-----|-----|
| 50 | `#FFF7ED` | tint backgrounds, subtle hover |
| 100 | `#FFEDD5` | selected row, badge bg |
| 200 | `#FED7AA` | borders on tinted surfaces |
| 300 | `#FDBA74` | dark-mode accent text |
| 400 | `#FB923C` | **dark-mode brand text/icon** |
| 500 | `#F97316` | **brand identity, focus ring, accents, badges** |
| 600 | `#EA580C` | gradients, hover tints |
| 700 | `#C2410C` | **primary CTA fill** (AA 5.1:1 w/ white); also brand text/link on white |
| 800 | `#9A3412` | **primary CTA hover**, pressed, deep accents |
| 900 | `#7C2D12` | — |
| 950 | `#431407` | dark tint bg |

### Neutral scale (zinc) — the canvas
`50 #FAFAFA · 100 #F4F4F5 · 200 #E4E4E7 · 300 #D4D4D8 · 400 #A1A1AA · 500 #71717A · 600 #52525B · 700 #3F3F46 · 800 #27272A · 900 #18181B · 950 #09090B`

### Semantic hues (chosen distinct from brand orange)
| Role | Light (text/solid) | Dark | Subtle bg (L/D) | Why |
|------|-----|------|-----------------|-----|
| Success | `#047857` / solid `#059669` | `#10B981` | `#ECFDF5` / `#052E22` | order placed, in-stock, paid |
| Warning | `#B45309` / icon `#F59E0B` | `#FBBF24` | `#FFFBEB` / `#3A2A05` | low stock, COD caution, VAT notices. Amber (yellower) stays distinct from brand orange |
| Error | `#DC2626` | `#EF4444` | `#FEF2F2` / `#3A0A0A` | validation, payment failure, destructive |
| Info | `#2563EB` | `#3B82F6` | `#EFF6FF` / `#0A1A3A` | neutral system messages, tips |

> Warning is deliberately amber, not orange — a saleprice orange and a "low stock" warning must never be confusable.

### Semantic tokens (what components actually reference)
Component code uses these role tokens, **never raw scale values**.

| Token | Light | Dark | Notes |
|-------|-------|------|-------|
| `--background` | `#FFFFFF` | `#09090B` | page |
| `--foreground` | `#18181B` | `#FAFAFA` | primary text |
| `--muted` | `#F4F4F5` | `#27272A` | subtle surface |
| `--muted-foreground` | `#52525B` | `#A1A1AA` | secondary text (AA-safe) |
| `--card` / `--card-foreground` | `#FFFFFF` / `#18181B` | `#18181B` / `#FAFAFA` | cards, panels |
| `--popover` / `--popover-foreground` | `#FFFFFF` / `#18181B` | `#18181B` / `#FAFAFA` | menus, tooltips |
| `--primary` | `#C2410C` | `#C2410C` | **CTA fill (white label, AA 5.1:1)** |
| `--primary-foreground` | `#FFFFFF` | `#FFFFFF` | white label on CTA |
| `--primary-hover` | `#9A3412` | `#9A3412` | CTA hover |
| `--secondary` / `-foreground` | `#F4F4F5` / `#18181B` | `#27272A` / `#FAFAFA` | secondary buttons |
| `--accent` / `-foreground` | `#FFF7ED` / `#9A3412` | `#27272A` / `#FDBA74` | hover tint, subtle highlights |
| `--brand-text` | `#C2410C` | `#FB923C` | orange as text/link/icon on neutral (AA-safe) |
| `--border` | `#E4E4E7` | `#27272A` | hairlines |
| `--input` | `#D4D4D8` | `#3F3F46` | field borders |
| `--ring` | `#F97316` | `#F97316` | focus ring |
| `--destructive` / `-foreground` | `#DC2626` / `#FFFFFF` | `#EF4444` / `#18181B` | delete/error actions |

**Contrast contract:** body text ≥ 4.5:1, large text (≥24px or ≥18.66px bold) and UI/icons ≥ 3:1. `--muted-foreground` chosen at neutral-600/400 to clear 4.5:1 on its background. `--primary` is `#C2410C` specifically so white labels clear AA (5.1:1) — the vivid `#F97316` is the brand *accent* (rings/badges/links), not the CTA fill, because white on `#F97316` fails (2.85:1).

---

## 3. Typography

**Family:** `Inter` (variable) via `next/font`. Fallback: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`. Prices/quantities/order numbers use `font-variant-numeric: tabular-nums` (Inter feature) — no separate mono font. Nepali (Devanagari) support is added later via `Noto Sans Devanagari` as a second `next/font` family (tracked for i18n).

**Weights:** 400 body · 500 buttons/labels · 600 cards & section headings · 700 major headings. (Load only these 4 axes.)

**Line height:** display 1.1 · headings 1.2 · body 1.5–1.6 · small 1.4.
**Letter spacing:** large headings `-0.02em` · h1–h3 `-0.01em` · body `0` · buttons `0.01em`.

### Scale (mobile → desktop, 8pt-aligned, rem)
| Token | Size (m→d) | Weight | LH | Tracking |
|-------|-----------|--------|----|---------|
| `display` | 40 → 56 | 700 | 1.1 | -0.02em |
| `h1` | 32 → 40 | 700 | 1.2 | -0.01em |
| `h2` | 24 → 32 | 700 | 1.2 | -0.01em |
| `h3` | 20 → 24 | 600 | 1.25 | -0.01em |
| `h4` | 18 → 20 | 600 | 1.3 | 0 |
| `body-lg` | 18 | 400 | 1.6 | 0 |
| `body` | 16 | 400 | 1.5 | 0 |
| `body-sm` | 14 | 400 | 1.45 | 0 |
| `caption` | 12 | 500 | 1.4 | 0 |
| `overline` | 12 | 600 | 1.3 | 0.04em (uppercase) |
| `button` | 14–16 | 500 | 1 | 0.01em |

### Ecommerce type rules
- **Product title:** 18–20px / 600, max 2 lines (clamp).
- **Price (current):** 24–32px / 700, tabular-nums.
- **Original price:** 16px / 500, `line-through`, `--muted-foreground`.
- **Discount badge:** 12–14px / 600.
- Responsive headings use `clamp()` so they scale fluidly between the mobile and desktop sizes.

---

## 4. Spacing & Layout

**8px grid** with a 4px half-step. Scale (px): `0 · 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 128`. Prefer multiples of 8; use 4 only for tight component internals.

**Breakpoints (mobile-first):** `sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1536`.
**Page gutters:** 16px (mobile) · 24px (≥md) · 32–48px (≥lg).
**Containers:** content max-width **1280px**; wide/marketing max **1440px**; prose max **72ch**.
**Grid:** 4 columns (mobile) · 8 (tablet) · 12 (desktop). **Product grid:** 2 → 3 → 4 (→5 at 2xl). Card gap: 16px mobile, 24px desktop.
**Touch target:** minimum **44×44px** interactive area on all pointer-coarse devices.

---

## 5. Radius

Medium-soft, per direction. Base `--radius = 12px`.
| Token | px | Use |
|-------|----|-----|
| `xs` | 4 | tags, tiny chips |
| `sm` | 6 | inputs (compact), badges |
| `md` | 8 | buttons, inputs, selects |
| `lg` | 12 | cards, popovers, product cards |
| `xl` | 16 | modals, sheets, media |
| `2xl` | 24 | hero/marketing surfaces |
| `full` | 9999 | avatars, pills, icon buttons |

---

## 6. Elevation

Minimal and soft — separation comes from space and hairline borders first, shadow second. **In dark mode, prefer borders over shadows** (shadows read as muddy); use the border tokens and only faint shadow.

| Token | Shadow (light) | Use |
|-------|----------------|-----|
| `xs` | `0 1px 2px rgba(0,0,0,.05)` | resting inputs |
| `sm` | `0 1px 3px rgba(0,0,0,.06), 0 1px 2px rgba(0,0,0,.04)` | cards at rest, product cards |
| `md` | `0 4px 12px rgba(0,0,0,.08)` | card hover, dropdowns |
| `lg` | `0 8px 24px rgba(0,0,0,.10)` | popovers, cart drawer |
| `xl` | `0 16px 48px rgba(0,0,0,.16)` | dialogs/modals |
| `nav` | `0 1px 0 rgba(0,0,0,.06)` | sticky header hairline |
| `focus` | `0 0 0 2px var(--background), 0 0 0 4px var(--ring)` | 2px-offset focus ring |

Hover lifts a resting card from `sm → md` (never higher). No colored shadows.

---

## 7. Iconography

**Library:** **Lucide** (`lucide-react`) — consistent 24px grid, 1.5–2px stroke, tree-shakeable named imports, MIT.

Rules:
- Default **20px**; 16px inline with `body-sm`, 24px for touch/nav. Never below 16px.
- Stroke inherits `currentColor` — icons take the text color of their context.
- Decorative icons: `aria-hidden="true"`. Meaningful icons (icon-only buttons): require `aria-label`.
- One metaphor per concept across the app (e.g., cart is always the same glyph). No mixing icon sets.
- Icon-only buttons still meet the 44px touch target and show a tooltip on hover/focus.

---

## 8. Motion

Fast and purposeful, 120–250ms. Tokens:

**Duration:** `fast 120ms` (hover, toggles) · `base 180ms` (most transitions) · `medium 240ms` (drawers, modal enter) · `slow 320ms` (page-level, used sparingly).
**Easing:** `--ease-out cubic-bezier(0.2,0,0,1)` (enter) · `--ease-in cubic-bezier(0.4,0,1,1)` (exit) · `--ease-in-out cubic-bezier(0.4,0,0.2,1)`.

| Pattern | Spec |
|---------|------|
| Hover (button/card) | bg/color 120ms ease-out; optional `translateY(-1px)` or `scale(1.02)` max |
| Focus | ring appears instantly (no delay) |
| Loading — skeleton | shimmer 1.5s ease-in-out infinite |
| Loading — spinner | 0.6s linear infinite |
| Page transition | fade + 8px slide, 200ms ease-out |
| Modal | overlay fade 150ms; content scale `0.98→1` + fade 200ms ease-out |
| Cart drawer | slide-in from right 240ms ease-out; overlay fade 150ms |
| Toast | slide/fade in 180ms; auto-dismiss; slide out 150ms ease-in |

**Reduced motion:** under `prefers-reduced-motion: reduce`, replace transforms with instant/opacity-only changes and stop looping animations. Never block a task on animation.

---

## Token authoring (implementation note)
At build time these become: CSS variables under `:root` (light) and `.dark` (dark) in `globals.css`, exposed to Tailwind via `@theme inline`. Components reference Tailwind utilities mapped to the semantic tokens (e.g., `bg-primary text-primary-foreground`). No component hard-codes a hex value — that is a lint-enforced rule (see `UI_GUIDELINES.md`).
