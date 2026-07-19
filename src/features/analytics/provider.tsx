"use client";

import * as React from "react";

import { setAnalyticsAdapter } from "./track";
import type { AnalyticsAdapter } from "./types";

/**
 * Build the configured adapter. Provider-agnostic: to enable a real provider,
 * detect its env key here and return an adapter that implements AnalyticsAdapter
 * (PostHog / GA4 / Segment / RudderStack). Until then, `track()`'s default QA
 * buffer is used. Kept out of feature code so swaps never ripple outward.
 */
function createAdapter(): AnalyticsAdapter | undefined {
  // e.g. if (process.env.NEXT_PUBLIC_POSTHOG_KEY) return createPostHogAdapter();
  return undefined; // → track() falls back to its default buffer
}

/**
 * AnalyticsProvider — registers the analytics adapter once on mount. Mount high
 * in the tree (root layout). Renders children unchanged.
 */
export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    const adapter = createAdapter();
    if (adapter) setAnalyticsAdapter(adapter);
    return () => setAnalyticsAdapter(undefined);
  }, []);

  return <>{children}</>;
}
