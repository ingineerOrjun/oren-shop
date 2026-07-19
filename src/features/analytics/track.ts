import type { AnalyticsEvent } from "./events";
import type { AnalyticsAdapter } from "./types";

/**
 * track() — the one API every feature calls. Dispatches a typed event to the
 * registered adapter (provider-agnostic). No-op on the server and until an
 * adapter exists, so it's always safe to call.
 */

let adapter: AnalyticsAdapter | undefined;

/**
 * Default adapter used until a real provider is registered. Buffers events on
 * `window.__OREN_ANALYTICS__` so they're inspectable in dev/QA without shipping
 * anything to a third party (no PII, no network).
 */
function defaultAdapter(): AnalyticsAdapter {
  return {
    capture(name, properties) {
      if (typeof window === "undefined") return;
      const w = window as unknown as { __OREN_ANALYTICS__?: unknown[] };
      (w.__OREN_ANALYTICS__ ??= []).push({ name, properties, ts: Date.now() });
    },
  };
}

/** Register a provider adapter (PostHog / GA4 / Segment / …). Pass `undefined` to reset. */
export function setAnalyticsAdapter(next: AnalyticsAdapter | undefined): void {
  adapter = next;
}

/** Record a typed analytics event. Client-only; safe no-op otherwise. */
export function track(event: AnalyticsEvent): void {
  if (typeof window === "undefined") return;
  if (!adapter) adapter = defaultAdapter();
  const { name, ...properties } = event;
  adapter.capture(name, properties as Record<string, unknown>);
}
