import { NextResponse } from "next/server";

import { completeMockPayment } from "@/features/payment/gateway/mock-gateway";
import { isMockGateway } from "@/features/payment/gateway/registry";
import { mockCompleteSchema } from "@/features/payment/validation/schemas";

/**
 * POST /api/checkout/khalti/mock/complete — sandbox-only. The local mock pay page
 * calls this to record how the "payment" resolved (success/cancel); the page
 * then navigates to the real callback, which verifies via the mock lookup. Only
 * available when the mock gateway is active (no live key). Never cached.
 */
export async function POST(request: Request): Promise<NextResponse> {
  if (!isMockGateway()) {
    return NextResponse.json({ ok: false, error: { code: "NOT_FOUND", message: "Not available." } }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const parsed = mockCompleteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { code: "INVALID_REQUEST", message: "Invalid." } }, { status: 422 });
  }

  const found = completeMockPayment(parsed.data.pidx, parsed.data.outcome);
  return NextResponse.json({ ok: found, data: null }, { headers: { "Cache-Control": "no-store" } });
}
