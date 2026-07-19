/**
 * Analytics plumbing types. The `AnalyticsAdapter` is the provider-agnostic
 * boundary: PostHog, GA4, Segment, or RudderStack each implement this same
 * interface, so swapping providers never touches feature code (which only calls
 * `track()`).
 */

export interface AnalyticsAdapter {
  /** Record an event. `name` is a typed event name; `properties` are its payload. */
  capture(name: string, properties?: Record<string, unknown>): void;
  /** Associate the current user with an id (optional; used after auth in M3). */
  identify?(id: string, traits?: Record<string, unknown>): void;
  /** Reset identity on sign-out (optional). */
  reset?(): void;
}
