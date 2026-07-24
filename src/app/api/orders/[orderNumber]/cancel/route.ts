import { NextResponse } from "next/server";

import { isOrderError } from "@/features/orders/lib/errors";
import { canAccessOrder } from "@/features/orders/server/access";
import { transitionOrderStatus } from "@/features/orders/server/order.service";

/**
 * POST /api/orders/[orderNumber]/cancel — customer cancels their own order.
 *
 * Authorized by the order-access cookie (the browser must own the order → else
 * 404, no enumeration). The state machine allows cancel only before shipping
 * (otherwise 409); cancelling restores stock and emails the customer. Never cached.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
): Promise<NextResponse> {
  const { orderNumber } = await params;

  if (!(await canAccessOrder(orderNumber))) {
    // Don't reveal whether the order exists.
    return NextResponse.json({ ok: false, error: { code: "ORDER_NOT_FOUND", message: "Order not found." } }, { status: 404 });
  }

  try {
    const { detail } = await transitionOrderStatus(orderNumber, "cancelled", null);
    return NextResponse.json({ ok: true, data: { status: detail.status } }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (isOrderError(error)) {
      return NextResponse.json({ ok: false, error: { code: error.code, message: error.message } }, { status: error.status });
    }
    return NextResponse.json({ ok: false, error: { code: "INTERNAL", message: "Something went wrong." } }, { status: 500 });
  }
}
