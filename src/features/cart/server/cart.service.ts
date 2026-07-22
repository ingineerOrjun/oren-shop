/**
 * Cart service — the server-side orchestration the route handlers call.
 *
 * Ties together the guest session (cookie), the repository (Prisma), stock
 * reconciliation, and the totals math (`computeCartTotals`, single source of
 * truth) into one {@link CartPayload}. Route handlers stay thin: parse → call a
 * service method → envelope the result. Server-only.
 */

import { computeCartTotals } from "@/domain/cart";

import type { CartPayload } from "../lib/api-contract";
import { cartRepository, type CartSnapshot } from "./cart.repository";
import { generateCartToken, readCartToken, writeCartToken } from "./session";

/**
 * The current visitor's cart (stock-reconciled), or null if none — used by
 * checkout to resolve the cart id/lines for the session without re-implementing
 * guest-token reading. Server-only.
 */
export async function getSessionCart(): Promise<CartSnapshot | null> {
  const token = await readCartToken();
  if (!token) return null;
  const cart = await cartRepository.getCart({ sessionToken: token });
  if (!cart) return null;
  const validated = await cartRepository.validateStock(cart.id);
  return { id: validated.id, lines: validated.lines };
}

/** Empty-cart payload for a visitor with no cart yet. */
function emptyPayload(): CartPayload {
  return { id: null, lines: [], totals: computeCartTotals([]), issues: [] };
}

/** Build the wire payload from a validated snapshot (totals are always derived). */
function toPayload(id: string, lines: CartPayload["lines"], issues: CartPayload["issues"]): CartPayload {
  return { id, lines, totals: computeCartTotals(lines), issues };
}

/** Load, stock-reconcile, and total the current visitor's cart (read path). */
export async function getCartPayload(): Promise<CartPayload> {
  const token = await readCartToken();
  if (!token) return emptyPayload();

  const cart = await cartRepository.getCart({ sessionToken: token });
  if (!cart) return emptyPayload();

  const validated = await cartRepository.validateStock(cart.id);
  return toPayload(validated.id, validated.lines, validated.issues);
}

/**
 * Ensure a writable cart exists for the current visitor, minting + persisting a
 * guest token (httpOnly cookie) on first write. Returns the cart id.
 */
async function ensureCartId(): Promise<string> {
  const existing = await readCartToken();
  if (existing) {
    const cart = await cartRepository.getCart({ sessionToken: existing });
    if (cart) return cart.id;
    // Token present but cart gone (expired/cleared) — recreate under same token.
    return (await cartRepository.createGuestCart(existing)).id;
  }
  const token = generateCartToken();
  await writeCartToken(token);
  return (await cartRepository.createGuestCart(token)).id;
}

/** Add an item, then return the reconciled, totalled cart. */
export async function addItemToCart(variantId: string, quantity: number): Promise<CartPayload> {
  const cartId = await ensureCartId();
  await cartRepository.addItem(cartId, variantId, quantity);
  const validated = await cartRepository.validateStock(cartId);
  return toPayload(validated.id, validated.lines, validated.issues);
}

/** Set a line's quantity (0 removes), then return the reconciled cart. */
export async function updateCartItem(variantId: string, quantity: number): Promise<CartPayload> {
  const cartId = await ensureCartId();
  await cartRepository.updateItem(cartId, variantId, quantity);
  const validated = await cartRepository.validateStock(cartId);
  return toPayload(validated.id, validated.lines, validated.issues);
}

/** Remove a line, then return the reconciled cart. */
export async function removeCartItem(variantId: string): Promise<CartPayload> {
  const cartId = await ensureCartId();
  await cartRepository.removeItem(cartId, variantId);
  const validated = await cartRepository.validateStock(cartId);
  return toPayload(validated.id, validated.lines, validated.issues);
}

/** Empty the cart. */
export async function clearCart(): Promise<CartPayload> {
  const token = await readCartToken();
  if (!token) return emptyPayload();
  const cart = await cartRepository.getCart({ sessionToken: token });
  if (!cart) return emptyPayload();
  const cleared = await cartRepository.clearCart(cart.id);
  return toPayload(cleared.id, cleared.lines, []);
}
