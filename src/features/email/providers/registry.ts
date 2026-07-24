/**
 * Email provider registry — resolves the active {@link EmailProvider}. Resend
 * when RESEND_API_KEY is configured, otherwise the inspectable log provider.
 * Single swap point; callers never know which provider is active.
 */

import { env } from "@/lib/env";

import { logEmailProvider } from "./log";
import { createResendProvider } from "./resend";
import type { EmailProvider } from "../types";

let cached: EmailProvider | null = null;

/** The active email provider (memoized). */
export function emailProvider(): EmailProvider {
  if (cached) return cached;
  cached = env.RESEND_API_KEY ? createResendProvider(env.RESEND_API_KEY) : logEmailProvider;
  return cached;
}

/** Test hook: override the active provider. */
export function setEmailProvider(provider: EmailProvider | null): void {
  cached = provider;
}
