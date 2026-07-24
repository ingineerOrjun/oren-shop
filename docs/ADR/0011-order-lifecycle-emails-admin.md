# ADR-0011 — Order lifecycle state machine, transactional emails, admin foundation

- **Status:** Accepted
- **Date:** 2026-07-24

## Context
M2-B3 builds the post-purchase experience: customers must always know where their order is (received → confirmed → shipped → delivered), admins must manage orders safely (no invalid status jumps, no oversell/undersell), and every step must be reliable (no duplicate emails, inventory always consistent). Checkout (M2-B2) already creates `PENDING` orders with an immutable snapshot + inventory ledger; this batch adds the lifecycle, the customer/admin surfaces, and email.

## Decision

1. **A single order state machine.** The status *type* + labels/tones stay in the shared `@/domain/order` (extended from 7 → 9 statuses: added `packed`, `out_for_delivery`; renamed `placed`→`pending` to match the Prisma enum). The *transition graph + guards* live in `features/orders/domain/state-machine.ts` (pure): `canTransition`/`transition`/`nextStatuses`/`getTimeline`/`getBadge`/`isCancellable`/`isRefundable`/`isTerminal`. The graph encodes the rules — **cancel only before shipping**, **refund only after delivery**, terminal cancelled/refunded. 100% unit-tested. Every write goes through `transition()`, so an invalid status can never persist.

2. **Status changes are transactional + audited + stock-safe.** `orderRepository.updateStatus` runs one transaction: validate the transition → update status → write an `AuditLog` entry (`{from,to}`) → **on cancel, restore stock** (increment + `RELEASE` inventory movement); **refund changes no stock** (goods delivered). The order's timeline is rebuilt from the audit log, so history is derived from the ledger of truth (no per-status timestamp columns).

3. **Transactional email as a provider- + queue-abstracted leaf feature** (`features/email`). `EmailProvider` (Resend, with an inspectable **log fallback** when no key — mirrors the analytics buffer) does transport only. `EmailQueue` decouples "should send" from sending so **checkout never blocks** (fire-and-forget; swappable for Redis/BullMQ later). Templates are **React Email** (one branded, responsive component rendering all 7 lifecycle emails: received, confirmed, packed, shipped, out-for-delivery, delivered, cancelled). **No duplicate emails** is guaranteed two ways: a `SENT` dedup check *and* a DB `@@unique([orderId, type])` on the new `OrderEmail` table.

4. **Schema additions (additive migration).** `OrderStatus` += `PACKED`,`OUT_FOR_DELIVERY`; new `OrderEmail` (dedup/record) + `OrderEmailType`/`EmailDeliveryStatus` enums; `Order.shipToEmail` (nullable) — because guest checkout must now capture an email to send anything. No breaking changes.

5. **Guest order access is an orders-feature concern.** The order-access cookie (checkout *grants*, orders *reads*) moved from checkout to `features/orders/server/access.ts` (checkout → orders, one direction; no cycle). Order history + detail + confirmation authorize through it — 404 for non-owned orders (no enumeration).

6. **Admin is a shared-secret foundation.** No auth system exists yet (Better Auth is M3), so `/admin/*` + `/api/admin/*` are gated by `ADMIN_ACCESS_TOKEN` (httpOnly session cookie; dev-token fallback in development; fail-closed in production). Documented as tech debt — M3 replaces it with real RBAC (the Role/Permission tables already exist).

7. **Reuse, don't duplicate.** Order reads use the design-system `Timeline`/`StatusBadge`/`OrderSummary`/`OrderCard`; totals stay in `computeCartTotals`; payment maps moved to `@/domain/payment`; the valley/ETA logic is the catalog's (`isValleyDistrict`/`estimateDelivery`). One `buildOrderEmailData` builds email data for both checkout (received) and status changes.

## Consequences
- **+** Invalid transitions and duplicate emails are impossible (state machine + DB unique constraint), and cancellation always restores stock — the three post-purchase-integrity risks, closed and DB-verified (`scripts/orders-smoke.ts`).
- **+** Customers have full visibility (history, detail, timeline, email at each step); admins manage safely with an audit trail.
- **+** Email + admin are seams: Resend→SES/SendGrid and the shared-secret gate→RBAC drop in without touching callers/pages.
- **−** Emails use a log provider until `RESEND_API_KEY` is set (pipeline verified end-to-end; real delivery pending the key). The queue is in-process (fire-and-forget) — a durable queue is needed for at-least-once delivery under crash/scale.
- **−** The admin gate is a shared secret (single role, no per-user audit actor, timing-naive compare) — a deliberate foundation, replaced in M3.
- **−** Order emails link to the cookie-gated order page (self-contained content covers it); cross-device access needs a signed magic-link (deferred with M3 auth).
- **−** `email_sent` analytics is emitted client-side from admin (proxy for "queued"); true server-side delivery/`email_opened` need the server analytics adapter (TD-015) + open tracking.

## Alternatives considered
- **Per-status timestamp columns** instead of deriving the timeline from the audit log: more columns, duplicated truth. Rejected — the audit log already records every change.
- **Email inline in the checkout request path:** would block/slow checkout and couple it to email delivery. Rejected for the queue seam.
- **A dedicated status-history table:** the existing `AuditLog` already fits (action + entity + metadata + timestamp). Reused it.
- **Building real auth now for admin:** that's M3 (Better Auth) — scoping it here would balloon the batch. A documented shared-secret foundation unblocks admin safely today.
