import * as Sentry from "@sentry/nextjs";

/**
 * Next.js instrumentation — runs once at server startup.
 * 1. Validates the environment at boot (fail fast on misconfiguration).
 * 2. Initializes Sentry server/edge error monitoring when SENTRY_DSN is set
 *    (a no-op otherwise — zero cost until configured).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("@/lib/env");
  }

  const dsn = process.env.SENTRY_DSN;
  if (dsn) {
    Sentry.init({
      dsn,
      environment: process.env.NODE_ENV,
      tracesSampleRate: 0.1,
    });
  }
}

// Reports errors thrown in nested React Server Components to Sentry.
export const onRequestError = Sentry.captureRequestError;
