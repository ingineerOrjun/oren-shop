import { NextResponse } from "next/server";

import { canAccessOrder } from "@/features/orders/server/access";
import { isPaymentError } from "@/features/payment/lib/errors";
import { retryPayment } from "@/features/payment/server/payment.service";

/**
 * POST /api/payments/[orderNumber]/retry — start a fresh gateway session for a
 * still-pending order the browser owns. Cookie-authorized (404 if not owned).
 * Returns the URL to redirect to. Never cached.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
): Promise<NextResponse> {
  const { orderNumber } = await params;
  if (!(await canAccessOrder(orderNumber))) {
    return NextResponse.json({ ok: false, error: { code: "ORDER_NOT_FOUND", message: "Order not found." } }, { status: 404 });
  }

  try {
    const { paymentUrl } = await retryPayment(orderNumber);
    return NextResponse.json({ ok: true, data: { redirectUrl: paymentUrl } }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (isPaymentError(error)) {
      return NextResponse.json({ ok: false, error: { code: error.code, message: error.message } }, { status: error.status });
    }
    return NextResponse.json({ ok: false, error: { code: "INTERNAL", message: "Something went wrong." } }, { status: 500 });
  }
}
