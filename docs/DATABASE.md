# Database Design

**Engine:** PostgreSQL · **ORM:** Prisma. Schema authored in `prisma/schema.prisma`; this doc is the human-readable companion (entities, relationships, invariants). Populated in detail during **M0-T4**.

## Principles (enforced)
- **Normalization** with explicit **foreign keys**; index every FK and every column used in filters/sorts.
- **Money = integers in paisa** (`Int`/`BigInt`), never floats. 1 NPR = 100 paisa.
- **Variant-level inventory.** Stock lives on `ProductVariant`, adjusted only via an append-only **`InventoryMovement`** ledger (reason-coded). Never mutate a raw counter without a movement row.
- **Soft deletes** (`deletedAt`) for catalog/user-facing records that must not vanish from history (products, reviews). Hard-delete only truly transient data.
- **Audit timestamps** (`createdAt`, `updatedAt`) on every table. Sensitive actions also write to `AuditLog`.
- **Marketplace-ready:** sellable/orderable entities carry `vendorId` (see [ADR-0003](ADR/0003-marketplace-ready-schema.md)).
- **Stable identifiers:** internal `cuid`/`uuid` PKs; separate human-facing slugs/order numbers.

## Status
Schema **implemented and validated** in `prisma/schema.prisma` (25 models). Prisma 7 with the **pg driver adapter** (`@prisma/adapter-pg`); connection string injected at runtime (see `src/server/db.ts`). Initial migration runs against a live Postgres (see Local setup below).

## Local setup
```bash
pnpm db:up                     # start Postgres via docker-compose (host port 5544)
pnpm db:migrate --name init    # create + apply the initial migration
pnpm db:seed                   # roles, permissions, admin, house vendor, categories
pnpm db:studio                 # browse data
```
Prefer your own Postgres? Point `DATABASE_URL` in `.env` at it and skip `db:up`.

## Entity map (v1 — implemented)
- **Identity/tenancy:** `User`, `Role`/`Permission`, `Vendor`, `VendorPayout`, `Address`
- **Catalog:** `Category` (self-referential), `Brand`, `Product`, `ProductVariant`, `ProductImage`
- **Inventory:** `InventoryMovement` (ledger)
- **Commerce:** `Cart`, `CartItem`, `Order`, `OrderItem`, `Payment`, `Shipment`, `Coupon`
- **Trust:** `Review`, `WishlistItem`
- **Ops:** `AuditLog`

Full field/relation/index detail lands with the schema in M0-T4.
