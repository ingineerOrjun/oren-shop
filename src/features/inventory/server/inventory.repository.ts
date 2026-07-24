/**
 * Inventory repository — the single home for stock *writes*, and the only place
 * the append-only `InventoryMovement` ledger + the cached `stockOnHand` /
 * `stockReserved` counters change. Every operation takes a Prisma transaction
 * client so it runs inside the caller's transaction (checkout, payment verify),
 * keeping stock changes atomic with the order/payment writes.
 *
 * Model:
 *   available = stockOnHand − stockReserved
 *   COD (immediate)      : `sell`    → stockOnHand −= qty            · SALE
 *   Gateway (2-phase)    : `reserve` → stockReserved += qty         · RESERVATION
 *                          `commit`  → stockOnHand −=, stockReserved −= · COMMIT (paid)
 *                          `release` → stockReserved −= qty          · RELEASE (failed/expired/cancelled)
 *   Cancel a sold order  : `restock` → stockOnHand += qty            · RETURN
 *
 * Movement `delta` is the signed change to the field the reason affects
 * (onHand for SALE/COMMIT/RETURN, reserved for RESERVATION/RELEASE).
 */

import { Prisma } from "@/generated/prisma/client";

import { InventoryError } from "../lib/errors";

/** A stock line: which variant, how many, and a label for error messages. */
export interface StockItem {
  variantId: string;
  quantity: number;
  title?: string;
}

type Tx = Prisma.TransactionClient;

/**
 * Reserve stock for a gateway checkout (holds it without selling). Atomic +
 * oversell-safe: a single guarded UPDATE checks `available >= qty` and bumps
 * `stockReserved` in one statement, so concurrent reservations can't oversell.
 */
export async function reserve(tx: Tx, items: StockItem[], reference: string): Promise<void> {
  for (const it of items) {
    const affected = await tx.$executeRaw`
      UPDATE "ProductVariant"
      SET "stockReserved" = "stockReserved" + ${it.quantity}, "updatedAt" = NOW()
      WHERE "id" = ${it.variantId}
        AND "deletedAt" IS NULL
        AND ("stockOnHand" - "stockReserved") >= ${it.quantity}
    `;
    if (affected !== 1) {
      throw new InventoryError("OUT_OF_STOCK", `"${it.title ?? "An item"}" is out of stock.`);
    }
    await tx.inventoryMovement.create({
      data: { variantId: it.variantId, delta: it.quantity, reason: "RESERVATION", reference },
    });
  }
}

/** Commit a reservation to a sale (payment succeeded): reserved → sold. */
export async function commit(tx: Tx, items: StockItem[], reference: string): Promise<void> {
  for (const it of items) {
    await tx.productVariant.updateMany({
      where: { id: it.variantId, stockReserved: { gte: it.quantity } },
      data: { stockOnHand: { decrement: it.quantity }, stockReserved: { decrement: it.quantity } },
    });
    await tx.inventoryMovement.create({
      data: { variantId: it.variantId, delta: -it.quantity, reason: "COMMIT", reference },
    });
  }
}

/** Release a reservation back to available (payment failed/expired/cancelled). */
export async function release(tx: Tx, items: StockItem[], reference: string): Promise<void> {
  for (const it of items) {
    await tx.productVariant.updateMany({
      where: { id: it.variantId, stockReserved: { gte: it.quantity } },
      data: { stockReserved: { decrement: it.quantity } },
    });
    await tx.inventoryMovement.create({
      data: { variantId: it.variantId, delta: -it.quantity, reason: "RELEASE", reference },
    });
  }
}

/**
 * Sell stock immediately (COD): atomic oversell guard on `stockOnHand`. This is
 * the M2-B2 behaviour, centralized here.
 */
export async function sell(tx: Tx, items: StockItem[], reference: string): Promise<void> {
  for (const it of items) {
    const dec = await tx.productVariant.updateMany({
      where: { id: it.variantId, deletedAt: null, stockOnHand: { gte: it.quantity } },
      data: { stockOnHand: { decrement: it.quantity } },
    });
    if (dec.count !== 1) {
      throw new InventoryError("OUT_OF_STOCK", `"${it.title ?? "An item"}" is out of stock.`);
    }
    await tx.inventoryMovement.create({
      data: { variantId: it.variantId, delta: -it.quantity, reason: "SALE", reference },
    });
  }
}

/** Restock a previously-sold order (cancel of a committed sale): sold → available. */
export async function restock(tx: Tx, items: StockItem[], reference: string): Promise<void> {
  for (const it of items) {
    await tx.productVariant.update({
      where: { id: it.variantId },
      data: { stockOnHand: { increment: it.quantity } },
    });
    await tx.inventoryMovement.create({
      data: { variantId: it.variantId, delta: it.quantity, reason: "RETURN", reference },
    });
  }
}

export const inventoryRepository = { reserve, commit, release, sell, restock };
