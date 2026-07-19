"use client";

import * as React from "react";

import type { AnalyticsEvent } from "../events";
import { track } from "../track";

/**
 * TrackEvent — fires a single analytics event once on mount. Lets a server
 * component (PDP, PLP) emit a view event without becoming a client component:
 * render `<TrackEvent event={{ name: "product_viewed", ... }} />`.
 *
 * A ref guard ensures it fires exactly once even if the parent re-renders with a
 * new event object (or under StrictMode double-mount).
 */
export function TrackEvent({ event }: { event: AnalyticsEvent }) {
  const fired = React.useRef(false);
  React.useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    track(event);
  }, [event]);
  return null;
}
