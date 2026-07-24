/**
 * Mock Khalti gateway — the default when `KHALTI_SECRET_KEY` is unset.
 *
 * Simulates the ePayment flow locally so the entire reserve → pay → verify →
 * commit/release path is verifiable without live credentials: `initiate` returns
 * a URL to a local sandbox pay page, that page reports the outcome via
 * `completeMockPayment`, and `lookup` returns it (server-to-server verification,
 * exactly like the real gateway). In-process store — dev/verification only; never
 * used once a real key is configured.
 */

import type { KhaltiGateway, KhaltiInitiateInput, KhaltiLookupResult, KhaltiStatus } from "./types";

interface MockRecord {
  status: KhaltiStatus;
  amountPaisa: number;
  transactionId?: string;
}

const store = new Map<string, MockRecord>();
let seq = 0;

/** Sandbox outcome a tester can pick on the mock pay page. */
export type MockOutcome = "success" | "cancel";

/** Called by the sandbox pay page to record how the "payment" resolved. */
export function completeMockPayment(pidx: string, outcome: MockOutcome): boolean {
  const record = store.get(pidx);
  if (!record) return false;
  if (outcome === "success") {
    record.status = "Completed";
    record.transactionId = `MOCK-TXN-${pidx.slice(-8).toUpperCase()}`;
  } else {
    record.status = "User canceled";
  }
  return true;
}

export const mockKhaltiGateway: KhaltiGateway = {
  id: "khalti-mock",
  async initiate(input: KhaltiInitiateInput) {
    seq += 1;
    const pidx = `mock_${Date.now().toString(36)}_${seq}`;
    store.set(pidx, { status: "Pending", amountPaisa: input.amountPaisa });
    return { pidx, paymentUrl: `/checkout/khalti/mock?pidx=${encodeURIComponent(pidx)}` };
  },
  async lookup(pidx: string): Promise<KhaltiLookupResult> {
    const record = store.get(pidx);
    if (!record) {
      return { pidx, status: "Failed", totalAmountPaisa: 0, transactionId: undefined, raw: { error: "unknown pidx" } };
    }
    return {
      pidx,
      status: record.status,
      totalAmountPaisa: record.amountPaisa,
      transactionId: record.transactionId,
      raw: { pidx, status: record.status, total_amount: record.amountPaisa, transaction_id: record.transactionId, mock: true },
    };
  },
};
