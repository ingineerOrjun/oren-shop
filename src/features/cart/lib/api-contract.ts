/**
 * Cart API contract — the wire shapes shared by the route handlers and the
 * client context. Pure types + tiny envelope helpers; no Prisma, no Next, no
 * React, so both sides import the exact same source of truth.
 *
 * Envelope matches the app convention: `{ ok: true, data }` on success,
 * `{ ok: false, error: { code, message } }` on failure.
 */

import type { CartLine, CartTotals } from "@/domain/cart";

import type { InventoryIssue } from "../domain/types";

/** The full cart payload every endpoint returns on success. */
export interface CartPayload {
  /** Cart id, or null when the visitor has no cart yet (empty state). */
  id: string | null;
  lines: CartLine[];
  totals: CartTotals;
  /** Stock adjustments applied while loading/validating, for user messaging. */
  issues: InventoryIssue[];
}

export interface ApiOk<T> {
  ok: true;
  data: T;
}

export interface ApiErr {
  ok: false;
  error: { code: string; message: string };
}

export type ApiResponse<T> = ApiOk<T> | ApiErr;

export function ok<T>(data: T): ApiOk<T> {
  return { ok: true, data };
}

export function err(code: string, message: string): ApiErr {
  return { ok: false, error: { code, message } };
}
