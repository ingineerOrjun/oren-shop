/**
 * Real Khalti gateway — talks to the Khalti ePayment API. Transport only:
 * `initiate` starts a payment session; `lookup` returns the authoritative status
 * (the callback is never trusted — verification is always via lookup). Activated
 * by the registry only when `KHALTI_SECRET_KEY` is set.
 */

import type {
  KhaltiGateway,
  KhaltiInitiateInput,
  KhaltiInitiateResult,
  KhaltiLookupResult,
  KhaltiStatus,
} from "./types";

const DEFAULT_BASE_URL = "https://a.khalti.com/api/v2";

function normalizeStatus(status: unknown): KhaltiStatus {
  const known: KhaltiStatus[] = [
    "Completed",
    "Pending",
    "Initiated",
    "Refunded",
    "Partially Refunded",
    "Expired",
    "User canceled",
    "Failed",
  ];
  return known.includes(status as KhaltiStatus) ? (status as KhaltiStatus) : "Failed";
}

export function createKhaltiGateway(secretKey: string, baseUrl = DEFAULT_BASE_URL): KhaltiGateway {
  const base = baseUrl.replace(/\/$/, "");
  const headers = { Authorization: `Key ${secretKey}`, "content-type": "application/json" };

  return {
    id: "khalti",
    async initiate(input: KhaltiInitiateInput): Promise<KhaltiInitiateResult> {
      const res = await fetch(`${base}/epayment/initiate/`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          return_url: input.returnUrl,
          website_url: input.websiteUrl,
          amount: input.amountPaisa,
          purchase_order_id: input.purchaseOrderId,
          purchase_order_name: input.purchaseOrderName,
          customer_info: input.customer
            ? { name: input.customer.name, email: input.customer.email, phone: input.customer.phone }
            : undefined,
        }),
      });
      if (!res.ok) throw new Error(`Khalti initiate failed (${res.status})`);
      const data = (await res.json()) as { pidx?: string; payment_url?: string };
      if (!data.pidx || !data.payment_url) throw new Error("Khalti initiate: malformed response");
      return { pidx: data.pidx, paymentUrl: data.payment_url };
    },
    async lookup(pidx: string): Promise<KhaltiLookupResult> {
      const res = await fetch(`${base}/epayment/lookup/`, {
        method: "POST",
        headers,
        body: JSON.stringify({ pidx }),
      });
      if (!res.ok) throw new Error(`Khalti lookup failed (${res.status})`);
      const data = (await res.json()) as {
        pidx: string;
        status: string;
        total_amount: number;
        transaction_id?: string | null;
      };
      return {
        pidx: data.pidx,
        status: normalizeStatus(data.status),
        totalAmountPaisa: data.total_amount,
        transactionId: data.transaction_id ?? undefined,
        raw: data,
      };
    },
  };
}
