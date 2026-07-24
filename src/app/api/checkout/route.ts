import { NextResponse } from "next/server";

import { err, ok } from "@/features/checkout/lib/api-contract";
import { isCheckoutError } from "@/features/checkout/lib/errors";
import { placeOrder } from "@/features/checkout/server/checkout.service";
import { checkoutRequestSchema } from "@/features/checkout/validation/schemas";
import { isPaymentError } from "@/features/payment";

/**
 * POST /api/checkout — place an order from the current cart.
 *
 * Body: { address, paymentMethod, idempotencyKey }. Only the address, method,
 * and idempotency key cross the wire — prices/shipping/totals are computed
 * server-side, so tampered amounts are impossible by construction. Returns a
 * `confirmed` order (COD) or a `redirect` to the gateway (Khalti). Idempotent;
 * never cached.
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
    const outcome = await placeOrder(parsed.data);
    return NextResponse.json(ok(outcome), {
      status: outcome.kind === "confirmed" ? 201 : 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    if (isCheckoutError(error) || isPaymentError(error)) {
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
