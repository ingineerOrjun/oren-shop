import { NextResponse } from "next/server";

import { err, ok } from "@/features/checkout/lib/api-contract";
import { isCheckoutError } from "@/features/checkout/lib/errors";
import { placeOrder } from "@/features/checkout/server/checkout.service";
import { checkoutRequestSchema } from "@/features/checkout/validation/schemas";

/**
 * POST /api/checkout — place an order from the current cart.
 *
 * Body: { address, paymentMethod, idempotencyKey }. Only the address, method,
 * and idempotency key cross the wire — prices/shipping/totals are computed
 * server-side, so tampered amounts are impossible by construction. Idempotent:
 * a repeated key returns the same order. Never cached.
 */
export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const parsed = checkoutRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      err("INVALID_REQUEST", "Please check your shipping details and try again."),
      { status: 422, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const { confirmation, replayed } = await placeOrder(parsed.data);
    return NextResponse.json(ok(confirmation), {
      status: replayed ? 200 : 201,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (isCheckoutError(error)) {
      return NextResponse.json(err(error.code, error.message), {
        status: error.status,
        headers: { "Cache-Control": "no-store" },
      });
    }
    return NextResponse.json(err("INTERNAL", "Something went wrong placing your order."), {
      status: 500,
      headers: { "Cache-Control": "no-store" },
    });
  }
}
