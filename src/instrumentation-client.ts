import * as Sentry from "@sentry/nextjs";

/**
 * Client-side Sentry init. No-op until NEXT_PUBLIC_SENTRY_DSN is set, so the
 * pre-launch client bundle stays lean and no events are sent in dev.
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
    // Session Replay off by default (privacy + bundle); errors still captured.
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0,
  });
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
