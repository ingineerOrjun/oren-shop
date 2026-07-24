import { redirect } from "next/navigation";

import { verifyPayment } from "@/features/payment/server/payment.service";
import { callbackQuerySchema } from "@/features/payment/validation/schemas";

/**
 * GET /api/checkout/khalti/callback — Khalti's return URL after payment.
 *
 * We do NOT trust the query params: `pidx` is extracted and the payment is
 * verified server-to-server (lookup) before any state change. Verification is
 * idempotent + duplicate-callback-proof (repository CAS). Then we redirect the
 * customer to their order with the outcome. Never cached.
 */
export async function GET(request: Request): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const parsed = callbackQuerySchema.safeParse({ pidx: searchParams.get("pidx") ?? "" });
  if (!parsed.success) {
    redirect("/cart");
  }

  const result = await verifyPayment(parsed.data.pidx);

  if (!result.orderNumber) {
    // Unknown / foreign pidx — reveal nothing.
    redirect("/cart");
  }
  const outcome = result.outcome === "success" ? "success" : "failed";
  redirect(`/account/orders/${result.orderNumber}?payment=${outcome}`);
}
