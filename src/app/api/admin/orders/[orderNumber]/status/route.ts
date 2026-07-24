import { NextResponse } from "next/server";

import { isAdmin } from "@/features/admin/server/auth";
import { isOrderError } from "@/features/orders/lib/errors";
import { transitionOrderStatus } from "@/features/orders/server/order.service";
import { statusUpdateSchema } from "@/features/orders/validation/schemas";

/**
 * PATCH /api/admin/orders/[orderNumber]/status — admin-only status transition.
 *
 * Admin-gated; the target status is zod-validated and the change is validated by
 * the state machine (illegal → 409), audited, and stock-restoring on cancel. On
 * success the matching customer email is enqueued (non-blocking). Never cached.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
): Promise<NextResponse> {
  if (!(await isAdmin())) {
    return NextResponse.json({ ok: false, error: { code: "UNAUTHORIZED", message: "Admin sign-in required." } }, { status: 401 });
  }

  const { orderNumber } = await params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const parsed = statusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { code: "INVALID_REQUEST", message: "Invalid status." } }, { status: 422 });
  }

  try {
    const { detail, emailQueued } = await transitionOrderStatus(orderNumber, parsed.data.status, null);
    return NextResponse.json(
      { ok: true, data: { status: detail.status, emailQueued } },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (isOrderError(error)) {
      return NextResponse.json({ ok: false, error: { code: error.code, message: error.message } }, { status: error.status });
    }
    return NextResponse.json({ ok: false, error: { code: "INTERNAL", message: "Something went wrong." } }, { status: 500 });
  }
}
