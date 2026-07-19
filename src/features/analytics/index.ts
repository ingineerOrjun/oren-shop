/** Analytics feature — public API. Provider-agnostic; features call only `track()`. */

export { track, setAnalyticsAdapter } from "./track";
export { AnalyticsProvider } from "./provider";
export { TrackEvent } from "./components/track-event";
export { TrackedLink } from "./components/tracked-link";
export { TrackedGrid } from "./components/tracked-grid";
export type { AnalyticsEvent, AnalyticsEventName } from "./events";
export type { AnalyticsAdapter } from "./types";
