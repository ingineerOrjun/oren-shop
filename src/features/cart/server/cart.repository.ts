/**
 * Cart repository — the ONLY place the cart feature touches Prisma.
 *
 * Every read returns domain `CartLine[]` (mapped at the boundary), never Prisma
 * models. Every write is stock- and purchasability-checked server-side, and
 * quantities are clamped with the same `validateQuantity`/`validateInventory`
 * the client uses — so optimistic and authoritative results converge. Prices are
 * always read live from the variant; the client's numbers are never trusted.
 */

import type { CartLine } from "@/domain/cart";
import { availableStock } from "@/features/inventory";
import { db } from "@/server/db";

import { validateInventory, validateQuantity } from "../domain/operations";
import type { InventoryIssue, StockMap } from "../domain/types";
import { CartError } from "../lib/errors";
import { CART_ITEM_SELECT, type CartItemRow, isLinePurchasable, toCartLine } from "./mappers";

/** A cart and its purchasable, priced lines. */
export interface CartSnapshot {
  id: string;
  lines: CartLine[];
}

/** {@link CartSnapshot} plus any stock adjustments made while loading. */
export interface ValidatedCart extends CartSnapshot {
  issues: InventoryIssue[];
}

/** Identity used to locate a cart: a signed-in user or a guest token. */
export interface CartOwner {
  userId?: string | null;
  sessionToken?: string | null;
}

// ── Internal helpers ─────────────────────────────────────────────────────────

/** Load, filter (purchasable only), and map a cart's lines to the domain shape. */
async function loadLines(cartId: string): Promise<CartLine[]> {
  const rows = (await db.cartItem.findMany({
    where: { cartId },
    orderBy: { createdAt: "asc" },
    select: CART_ITEM_SELECT,
  })) as CartItemRow[];
  return rows.filter(isLinePurchasable).map(toCartLine);
}

/** Live available-stock snapshot for a set of variant ids. */
async function stockFor(variantIds: string[]): Promise<StockMap> {
  if (variantIds.length === 0) return {};
  const variants = await db.productVariant.findMany({
    where: { id: { in: variantIds } },
    select: { id: true, stockOnHand: true, stockReserved: true },
  });
  const map: StockMap = {};
  for (const v of variants) map[v.id] = availableStock(v);
  return map;
}

/** Fetch the purchasable variant for a write, or throw a typed error. */
async function requirePurchasableVariant(variantId: string) {
  const variant = await db.productVariant.findFirst({
    where: { id: variantId, deletedAt: null, product: { status: "ACTIVE", deletedAt: null } },
    select: { id: true, stockOnHand: true, stockReserved: true },
  });
  if (!variant) {
    throw new CartError("VARIANT_UNAVAILABLE", "This item is no longer available.");
  }
  return variant;
}

// ── Public API ───────────────────────────────────────────────────────────────

export const cartRepository = {
  /** Create an empty guest cart bound to a session token. */
  async createGuestCart(sessionToken: string): Promise<CartSnapshot> {
    const cart = await db.cart.create({ data: { sessionToken }, select: { id: true } });
    return { id: cart.id, lines: [] };
  },

  /**
   * Find a cart by user (preferred) or guest token. Returns null if none exists.
   * A signed-in user's cart always wins over any lingering guest token.
   */
  async getCart(owner: CartOwner): Promise<CartSnapshot | null> {
    const cart = await db.cart.findFirst({
      where: owner.userId
        ? { userId: owner.userId }
        : owner.sessionToken
          ? { sessionToken: owner.sessionToken }
          : { id: "__none__" },
      select: { id: true },
    });
    if (!cart) return null;
    return { id: cart.id, lines: await loadLines(cart.id) };
  },

  /** Get the visitor's cart, creating a guest cart bound to `sessionToken` if absent. */
  async getOrCreateCart(owner: CartOwner & { sessionToken: string }): Promise<CartSnapshot> {
    const existing = await this.getCart(owner);
    if (existing) return existing;
    return this.createGuestCart(owner.sessionToken);
  },

  /**
   * Add `quantity` of a variant to the cart, merging with any existing line.
   * Validates purchasability + stock; clamps the resulting quantity to what's
   * available. Throws {@link CartError} for unavailable / out-of-stock items.
   */
  async addItem(cartId: string, variantId: string, quantity: number): Promise<CartSnapshot> {
    const variant = await requirePurchasableVariant(variantId);
    const available = availableStock(variant);
    if (available < 1) throw new CartError("OUT_OF_STOCK", "This item is out of stock.");

    const existing = await db.cartItem.findUnique({
      where: { cartId_variantId: { cartId, variantId } },
      select: { quantity: true },
    });
    const nextQty = validateQuantity((existing?.quantity ?? 0) + quantity, available);

    await db.cartItem.upsert({
      where: { cartId_variantId: { cartId, variantId } },
      create: { cartId, variantId, quantity: nextQty },
      update: { quantity: nextQty },
    });
    await db.cart.update({ where: { id: cartId }, data: { updatedAt: new Date() } });

    return { id: cartId, lines: await loadLines(cartId) };
  },

  /**
   * Set an exact quantity for a line. A quantity below the minimum removes it.
   * If the variant has since gone out of stock, the line is removed.
   */
  async updateItem(cartId: string, variantId: string, quantity: number): Promise<CartSnapshot> {
    if (quantity < 1) return this.removeItem(cartId, variantId);

    const variant = await requirePurchasableVariant(variantId);
    const available = availableStock(variant);
    if (available < 1) return this.removeItem(cartId, variantId);

    await db.cartItem.update({
      where: { cartId_variantId: { cartId, variantId } },
      data: { quantity: validateQuantity(quantity, available) },
    });
    await db.cart.update({ where: { id: cartId }, data: { updatedAt: new Date() } });

    return { id: cartId, lines: await loadLines(cartId) };
  },

  /** Remove a variant's line (no-op if absent). */
  async removeItem(cartId: string, variantId: string): Promise<CartSnapshot> {
    await db.cartItem.deleteMany({ where: { cartId, variantId } });
    await db.cart.update({ where: { id: cartId }, data: { updatedAt: new Date() } });
    return { id: cartId, lines: await loadLines(cartId) };
  },

  /** Empty the cart. */
  async clearCart(cartId: string): Promise<CartSnapshot> {
    await db.cartItem.deleteMany({ where: { cartId } });
    await db.cart.update({ where: { id: cartId }, data: { updatedAt: new Date() } });
    return { id: cartId, lines: [] };
  },

  /**
   * Reconcile the cart against live stock: drop out-of-stock lines, cap lines
   * that exceed availability, and report every change. Persists the corrections
   * so the stored cart never holds an unbuyable quantity. Run on every load.
   */
  async validateStock(cartId: string): Promise<ValidatedCart> {
    const lines = await loadLines(cartId);
    const stock = await stockFor(lines.map((l) => l.variantId).filter((id): id is string => Boolean(id)));
    const { lines: reconciled, issues } = validateInventory(lines, stock);

    if (issues.length > 0) {
      await db.$transaction(
        issues.map((issue) =>
          issue.type === "removed"
            ? db.cartItem.deleteMany({ where: { cartId, variantId: issue.variantId } })
            : db.cartItem.update({
                where: { cartId_variantId: { cartId, variantId: issue.variantId } },
                data: { quantity: issue.available },
              }),
        ),
      );
    }

    return { id: cartId, lines: reconciled, issues };
  },

  /**
   * Merge a guest cart into a user's cart when they sign in (M3), summing shared
   * variants (clamped to stock) and moving guest-only lines over, then deleting
   * the guest cart. Returns the resulting user cart. Idempotent-safe: a missing
   * guest cart just returns/ensures the user cart.
   */
  async mergeGuestIntoUser(sessionToken: string, userId: string): Promise<CartSnapshot> {
    const guest = await db.cart.findUnique({
      where: { sessionToken },
      select: { id: true, items: { select: { variantId: true, quantity: true } } },
    });

    const userCart =
      (await db.cart.findFirst({ where: { userId }, select: { id: true } })) ??
      (await db.cart.create({ data: { userId }, select: { id: true } }));

    if (!guest) return { id: userCart.id, lines: await loadLines(userCart.id) };

    for (const item of guest.items) {
      // addItem re-validates stock + clamps; unavailable guest items are skipped.
      try {
        await this.addItem(userCart.id, item.variantId, item.quantity);
      } catch {
        // Variant became unavailable between sessions — drop it silently.
      }
    }

    await db.cart.delete({ where: { id: guest.id } });
    return { id: userCart.id, lines: await loadLines(userCart.id) };
  },
};
