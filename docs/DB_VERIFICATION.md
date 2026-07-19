# Database Verification — M1 Phase 0

**Date:** 2026-07-19 · **Result:** ✅ **PASSED** · Re-run anytime with `pnpm db:verify`.

Infrastructure verification gate before any M1 catalog code. Every item below was executed and confirmed.

## Environment used
- **Docker Desktop daemon was unavailable** this session (would not start from a non-interactive shell). Per the approved plan ("Docker or external instance"), verification ran against the **native local PostgreSQL on `:5432`**.
- Created an **isolated** role + database so the machine's other databases (`futsalbook`, `school_*`, …) were **untouched**:
  - Role `oren` (LOGIN, `CREATEDB` — required for Prisma Migrate's shadow database).
  - Database `oren_shop` owned by `oren`.
- `.env` `DATABASE_URL` points at `postgresql://oren:oren_dev_pw@localhost:5432/oren_shop?schema=public` for this session. **Revert to `:5544`** to use the docker-compose instance once Docker is available (identical credentials/schema).

## Steps executed
| Step | Command | Result |
|---|---|---|
| Migrate | `pnpm db:migrate --name init` | ✅ `20260719045548_init` created + applied; schema in sync |
| Seed | `pnpm db:seed` | ✅ 18 permissions · 3 roles · 1 admin user · 1 house vendor · 14 categories |
| Verify | `pnpm db:verify` | ✅ see below |
| Studio | `pnpm db:studio` | ✅ all tables listed; Category shows 14 rows (cuid PKs + `createdAt`) |

## Schema verification (`pnpm db:verify`)
- **27 tables:** Address, AuditLog, Brand, Cart, CartItem, Category, Coupon, InventoryMovement, Order, OrderItem, Payment, Permission, Product, ProductImage, ProductOption, ProductOptionValue, ProductVariant, Review, Role, RolePermission, Shipment, User, UserRole, VariantOptionValue, Vendor, VendorPayout, WishlistItem.
- **Constraints:** 28 primary keys · **36 foreign keys** · uniqueness enforced by **46 unique indexes** (`User_email_key`, `Product_slug_key`, `Category_slug_key`, `Vendor_slug_key`, `Brand_slug_key`, …). *(Prisma implements `@unique` as unique indexes, not named `UNIQUE` table constraints — hence 0 in the constraint count, 46 in indexes.)*
- **Indexes:** 87 total (PKs + FKs + unique + explicit `@@index`).
- **Migrations:** `20260719045548_init` recorded in `_prisma_migrations`.

## Prisma client verification
- Generated client (`src/generated/prisma`) loads and queries successfully.
- **Relation join:** `Role "Administrator"` → 18 permissions (many-to-many via `RolePermission`) ✅
- **Self-referential relation:** 8 root categories; e.g. `Electronics` → 3 children ✅

## Issues found & fixed during verification
1. **`P3014` — shadow database permission.** The `oren` role lacked `CREATEDB`, which `prisma migrate dev` needs for drift detection. **Fix:** `ALTER ROLE oren CREATEDB`.
2. **Seed failed with SASL "password must be a string".** `prisma/seed.ts` read `process.env.DATABASE_URL` but never loaded `.env` (unlike `prisma.config.ts`), so the client connected with no password. **Fix:** added `import "dotenv/config"` + a null-guard to `seed.ts`.

## Follow-ups (non-blocking)
- When Docker is available: `pnpm db:down`? (N/A) — start docker, point `.env` back to `:5544`, and `pnpm db:migrate deploy` to reproduce on the compose instance.
- To remove the local verification objects later: `DROP DATABASE oren_shop; DROP ROLE oren;` (as `postgres`).

**Gate status: PASSED — clear to begin M1-B1 feature work.**
