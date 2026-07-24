/**
 * Khalti gateway registry — resolves the active gateway: the real Khalti API when
 * `KHALTI_SECRET_KEY` is configured, otherwise the local mock. Callers never know
 * which is active. A test hook allows injecting a stub.
 */

import { env } from "@/lib/env";

import { createKhaltiGateway } from "./khalti-gateway";
import { mockKhaltiGateway } from "./mock-gateway";
import type { KhaltiGateway } from "./types";

let cached: KhaltiGateway | null = null;

export function khaltiGateway(): KhaltiGateway {
  if (cached) return cached;
  cached = env.KHALTI_SECRET_KEY
    ? createKhaltiGateway(env.KHALTI_SECRET_KEY, env.KHALTI_BASE_URL)
    : mockKhaltiGateway;
  return cached;
}

/** True when running against the local mock (no live key) — surfaced in the UI. */
export function isMockGateway(): boolean {
  return khaltiGateway().id === "khalti-mock";
}

/** Test hook: override the active gateway. */
export function setKhaltiGateway(gateway: KhaltiGateway | null): void {
  cached = gateway;
}
