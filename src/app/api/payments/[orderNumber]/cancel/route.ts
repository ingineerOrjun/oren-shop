import { NextResponse } from "next/server";

import { canAccessOrder } from "@/features/orders/server/access";
import { cancelReservation } from "@/features/payment/server/payment.service";

/**
 * POST /api/payments/[orderNumber]/cancel — customer abandons a pending gateway
 * payment: releases the held stock and cancels the order. Cookie-authorized (404
 * if not owned). Guarded so it can't race the verification. Never cached.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
): Promise<NextResponse> {
  const { orderNumber } = await params;
  if (!(await canAccessOrder(orderNumber))) {
    return NextResponse.json({ ok: false, error: { code: "ORDER_NOT_FOUND", message: "Order not found." } }, { status: 404 });
  }

  const result = await cancelReservation(orderNumber);
  return NextResponse.json({ ok: true, data: { status: "cancelled", changed: result.changed } }, { headers: { "Cache-Control": "no-store" } });
}
