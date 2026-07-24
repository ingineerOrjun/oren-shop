# M2-B3 — Order Management, Emails & Customer Orders

Reference doc for the post-purchase experience. Decision record: [ADR-0011](ADR/0011-order-lifecycle-emails-admin.md).

## Overview

Everything that happens after "Place order": the order **lifecycle** (a validated state machine), **customer** order history + detail with a status timeline, **transactional email** at each milestone (no duplicates), an **admin** order-management panel, and **inventory consistency** on cancellation. Two new features — `features/orders` and `features/email` — plus an admin gate. Migration `order_lifecycle_and_emails` (additive).

## Architecture

```
features/orders/
  domain/     state-machine (transitions + guards + timeline/badge), types (OrderListItem/OrderDetail/OrderAddress)
  server/     order.repository (ONLY Prisma consumer — reads + transactional status change),
              order.service (guest history/detail, admin transition + email), access (guest cookie), email-data
  components/ order-detail-view, admin-order-table, admin-status-control (client), order-cancel-button (client)
  lib/        errors (OrderError), format (dates) · validation/ (zod)
features/email/                     (leaf feature — no dep on orders/checkout)
  types/      EmailProvider, EmailMessage/Result, OrderEmailData/Type
  providers/  resend (real), log (fallback), registry
  queue/      EmailQueue (immediate, swappable)
  templates/  order-email (React Email, 5 variants), render
  service/    email.service (dedup → render → send → record) · server/ email.repository (OrderEmail)
features/admin/server/ auth (shared-secret gate) · components/ login-form, logout
```

Reused (not duplicated): status labels/tones (`@/domain/order`), totals (`computeCartTotals`), payment maps (`@/domain/payment`), valley/ETA (`@/features/catalog` delivery), design-system `Timeline`/`StatusBadge`/`OrderSummary`/`OrderCard`. One `buildOrderEmailData` serves both checkout (received) and status-change emails.

## Order lifecycle (state machine)

Pure module `features/orders/domain/state-machine.ts`. Statuses + happy path (`@/domain/order`):

```
pending → confirmed → processing → packed → shipped → out_for_delivery → delivered
   └─────────── cancelled (only before shipping) ───────────┘         delivered → refunded
```

`ORDER_TRANSITIONS` is the graph; `canTransition`/`transition` (throws `InvalidTransitionError`)/`nextStatuses`/`isCancellable`/`isRefundable`/`isTerminal`/`getBadge`/`getColor`/`getTimeline`. **Cancel only before shipping; refund only after delivery**; cancelled/refunded terminal. 100% unit-tested (`state-machine.test.ts`).

`orderRepository.updateStatus` (transactional): validate via `transition()` → update status → write `AuditLog` (`{from,to}`) → **on cancel restore stock** (increment + `RELEASE` movement) / **refund: no stock change**. The detail **timeline is derived from the audit log** (+ `placedAt`) — no per-status columns.

## Customer surfaces

- **`/account/orders`** — SSR history (this browser's orders via the access cookie): status badge, number, date, total, item count, thumbnails, "View", pagination.
- **`/account/orders/[orderNumber]`** — SSR detail: timeline (with timestamps), items + totals (`OrderSummary`), shipping address, ETA, tracking/invoice placeholders, and a **cancel** control when still cancellable.
- Cancel posts to `POST /api/orders/[orderNumber]/cancel` — cookie-authorized (404 if not owned), state-machine-guarded (409 if shipped), restores stock, emails the customer.

## Guest order access

Moved to `features/orders/server/access.ts` (checkout grants at creation, orders reads). httpOnly `oren_orders` cookie lists this browser's order numbers → **404 for non-owned orders** (no enumeration; browser-verified). Logged-in owners authorized in M3.

## Email architecture

- **Provider abstraction** — `EmailProvider.send(message)`. `resend` (real, gated on `RESEND_API_KEY`) or `log` (inspectable fallback: records + a non-sensitive console line, no network). Registry picks one; callers never know which.
- **Queue** — `EmailQueue.enqueue(job)`; the launch impl runs immediately but **non-blocking** (fire-and-forget), so **checkout never blocks**. Swap for Redis/BullMQ/Cloud Tasks later, callers unchanged.
- **Templates** — one branded, responsive **React Email** component renders all **7** lifecycle emails (received, confirmed, packed, shipped, out-for-delivery, delivered, cancelled), varying headline/message/items; plaintext fallback generated from the same component. Emails fire at each milestone transition (processing sends none by design).
- **Service** — `sendOrderEmail(type, data)`: dedup (skip if `SENT`) → render → send → record. `queueOrderEmail` is the non-blocking entry.
- **No duplicate emails** — two guarantees: the `SENT` dedup check **and** a DB `@@unique([orderId, type])` on `OrderEmail`. Verified (`orders-smoke.ts`: second send skipped, one row).

Emails fire: **received** (checkout, non-blocking), **confirmed/shipped/delivered** (admin transition), **cancelled** (admin or customer cancel).

## Inventory consistency

Order creation decrements stock (SALE, M2-B2). **Cancellation restores** it: increment `stockOnHand` + a `RELEASE` `InventoryMovement` (reference = order id), inside the status transaction. **Refund changes no stock** (goods delivered). The `InventoryMovement` ledger stays the single source of truth. Verified (`orders-smoke.ts`: stock restored, one RELEASE row).

## Admin foundation

Shared-secret gate (`ADMIN_ACCESS_TOKEN`; dev fallback `oren-dev-admin`; **fail-closed in production**). Sign-in (`/admin/login`) sets an httpOnly session cookie; `requireAdminPage`/`isAdmin` guard every `/admin/*` page and `/api/admin/*` route. `/admin/orders` — search (number/name/phone), status filter, pagination, table. `/admin/orders/[orderNumber]` — full detail + a status control offering only the **legal next transitions**. `PATCH /api/admin/orders/[orderNumber]/status` re-validates server-side. Admin pages are `force-dynamic` (per-request auth). RBAC replaces this in M3 (Role/Permission tables exist).

## Analytics

`order_confirmed`/`order_shipped`/`order_delivered`/`order_cancelled` (fired client-side from the admin control / customer cancel after the server confirms), `email_sent` (from admin when the API reports the email queued), `email_opened` (placeholder — needs a pixel + provider webhook). All through the typed `track()`.

## Security

- **Never trust client status** — the target status is zod-enum-validated and the *transition* is state-machine-validated server-side; illegal → 409.
- **Authorization** — admin routes gated by the session; customer order routes gated by the access cookie (404, no enumeration). No order-number enumeration (browser-verified 404).
- Parameterized Prisma throughout; unexpected errors return generic 500 (no leakage); tokens never logged; email log lines carry no secrets.
- **Deferred**: RBAC + per-user audit actor (M3), rate limiting (M6), cross-device magic-link (M3).

## Performance

- Customer + admin pages are **Server Components**; only the status/cancel controls are thin client islands. Reads are indexed single queries (order by number / `IN` numbers / filtered list) + one audit read for the timeline.
- Email is **off the request path** (queue) — checkout and admin transitions don't wait on delivery.
- Order pages are per-request (private) — not cached; catalog/PDP keep their cached/server-rendered profile.

## Testing

- **Domain**: state machine (transitions, guards, terminal, no-op/skip rejection, badges, timeline), order timeline.
- **Mappers**: list/admin/detail mapping, stored-totals, canCancel.
- **Email**: service (dedup, send, record SENT/FAILED, no-recipient skip) with a mock provider; template render (subject/HTML/plaintext, brand, cancelled omits items).
- **Payment**: Prisma-map + label helpers.
- **API**: admin status (401 unauth, 200 + emailQueued, 422 invalid, 409 illegal), customer cancel (404 not-owned, 200, 409 too-late).
- **Component**: admin status control (legal buttons per status, terminal, a11y).
- **DB integration** (`scripts/orders-smoke.ts`): full lifecycle + audit (6 entries) + invalid-transition + email dedup + cancel-restores-stock, with cleanup.
- **Browser**: order → received email → history → detail/timeline → admin confirm + email → invalid transition 409 → customer cancel + cancelled email → unauthorized 404 → no duplicate emails → console clean; light/dark, mobile/desktop.

Total suite: **397 tests**, 0 skipped.

## Business impact & KPIs

Optimizes for **customer confidence** (immediate + ongoing order visibility), **support reduction** ("where is my order?" answered by history + timeline + email), **repeat purchase** (a trustworthy post-purchase experience), and **operational efficiency** (safe admin management, no invalid states, accurate inventory). KPIs to watch once live: order-confirmation email delivery/open rate, "where's my order" support ticket rate, cancellation rate + reasons, inventory accuracy (ledger vs on-hand), repeat-purchase rate. Future A/B tests: email copy/subject lines, confirmation-page cross-sell, cancel-flow retention prompts.

## Known limitations (all tracked)

- **Emails use the log provider** until `RESEND_API_KEY` is set (pipeline verified end-to-end) (ADR-0011).
- **Email queue is in-process** (fire-and-forget) — durable delivery needs a broker (TD-024, R-022).
- **Admin is a shared secret**, no RBAC/per-user actor (TD-025, R-021) — M3.
- **Order-email links are cookie-gated** (self-contained content covers it); cross-device needs a signed magic-link (TD-025).
- **`email_opened` is a placeholder**; `email_sent` is a client proxy (TD-026).
