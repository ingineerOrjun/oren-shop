/**
 * Khalti gateway contracts — the transport seam for the Khalti ePayment API.
 * A gateway does I/O only (initiate a payment session, look up its status); it
 * makes no decisions about orders/stock/emails. The payment service owns that.
 * The real gateway talks to Khalti; a local mock lets the whole flow be verified
 * without live credentials (mirrors the email log fallback).
 */

/** Khalti ePayment statuses (from the lookup API). */
export type KhaltiStatus =
  | "Completed"
  | "Pending"
  | "Initiated"
  | "Refunded"
  | "Partially Refunded"
  | "Expired"
  | "User canceled"
  | "Failed";

export interface KhaltiInitiateInput {
  amountPaisa: number;
  /** Our internal order id (Khalti `purchase_order_id`). */
  purchaseOrderId: string;
  /** Human order number (Khalti `purchase_order_name`). */
  purchaseOrderName: string;
  returnUrl: string;
  websiteUrl: string;
  customer?: { name?: string; email?: string; phone?: string };
}

export interface KhaltiInitiateResult {
  /** Khalti payment identifier — persisted as `Payment.providerRef`. */
  pidx: string;
  /** Where to redirect the customer to pay. */
  paymentUrl: string;
}

export interface KhaltiLookupResult {
  pidx: string;
  status: KhaltiStatus;
  totalAmountPaisa: number;
  transactionId?: string;
  /** Raw gateway payload, stored for audit. */
  raw: unknown;
}

export interface KhaltiGateway {
  readonly id: string;
  initiate(input: KhaltiInitiateInput): Promise<KhaltiInitiateResult>;
  lookup(pidx: string): Promise<KhaltiLookupResult>;
}
