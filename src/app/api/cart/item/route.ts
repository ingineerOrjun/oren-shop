import { NextResponse } from "next/server";

import { err, ok } from "@/features/cart/lib/api-contract";
import { isCartError } from "@/features/cart/lib/errors";
import { removeCartItem } from "@/features/cart/server/cart.service";
import { removeItemSchema } from "@/features/cart/validation/schemas";

/**
 * DELETE /api/cart/item — remove a single line by variant id { variantId }.
 * Separate from `DELETE /api/cart` (which clears the whole cart). zod-validated,
 * never cached.
 */
export async function DELETE(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const parsed = removeItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(err("INVALID_REQUEST", "Invalid remove request."), { status: 422 });
  }

  try {
    const cart = await removeCartItem(parsed.data.variantId);
    return NextResponse.json(ok(cart), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (isCartError(error)) {
      return NextResponse.json(err(error.code, error.message), { status: error.status });
    }
    return NextResponse.json(err("INTERNAL", "Something went wrong."), { status: 500 });
  }
}
