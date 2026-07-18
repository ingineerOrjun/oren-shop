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

## Entity map (v1 — to be finalized in M0-T4)
- **Identity/tenancy:** `User`, `Role`/`Permission`, `Vendor`, `VendorPayout`, `Address`
- **Catalog:** `Category` (self-referential), `Brand`, `Product`, `ProductVariant`, `ProductImage`
- **Inventory:** `InventoryMovement` (ledger)
- **Commerce:** `Cart`, `CartItem`, `Order`, `OrderItem`, `Payment`, `Shipment`, `Coupon`
- **Trust:** `Review`, `WishlistItem`
- **Ops:** `AuditLog`

Full field/relation/index detail lands with the schema in M0-T4.
