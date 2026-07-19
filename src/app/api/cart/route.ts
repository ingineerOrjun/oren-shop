import { NextResponse } from "next/server";

import {
  addItemToCart,
  clearCart,
  getCartPayload,
  updateCartItem,
} from "@/features/cart/server/cart.service";
import { err, ok } from "@/features/cart/lib/api-contract";
import { isCartError } from "@/features/cart/lib/errors";
import { addItemSchema, updateItemSchema } from "@/features/cart/validation/schemas";

/**
 * Cart collection endpoint.
 *   GET    → current cart (stock-reconciled + totalled)
 *   POST   → add an item        { variantId, quantity }
 *   PATCH  → set item quantity  { variantId, quantity }  (0 removes)
 *   DELETE → clear the whole cart
 *
 * Every write is zod-validated; the body only ever carries a variant id + a
 * quantity — prices/totals are derived server-side. Never cached (per-visitor).
 */

/** Uniform error → HTTP mapping for the cart routes. */
function fail(error: unknown): NextResponse {
  if (isCartError(error)) {
    return NextResponse.json(err(error.code, error.message), { status: error.status });
  }
  // Unexpected: don't leak internals.
  return NextResponse.json(err("INTERNAL", "Something went wrong."), { status: 500 });
}

/** Parse a JSON body, returning null on malformed input. */
async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

const NO_STORE = { "Cache-Control": "no-store" } as const;

export async function GET(): Promise<NextResponse> {
  try {
    const cart = await getCartPayload();
    return NextResponse.json(ok(cart), { headers: NO_STORE });
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const parsed = addItemSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json(err("INVALID_REQUEST", "Invalid add-to-cart request."), { status: 422 });
  }
  try {
    const cart = await addItemToCart(parsed.data.variantId, parsed.data.quantity);
    return NextResponse.json(ok(cart), { headers: NO_STORE });
  } catch (error) {
    return fail(error);
  }
}

export async function PATCH(request: Request): Promise<NextResponse> {
  const parsed = updateItemSchema.safeParse(await readJson(request));
  if (!parsed.success) {
    return NextResponse.json(err("INVALID_REQUEST", "Invalid quantity update."), { status: 422 });
  }
  try {
    const cart = await updateCartItem(parsed.data.variantId, parsed.data.quantity);
    return NextResponse.json(ok(cart), { headers: NO_STORE });
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(): Promise<NextResponse> {
  try {
    const cart = await clearCart();
    return NextResponse.json(ok(cart), { headers: NO_STORE });
  } catch (error) {
    return fail(error);
  }
}
