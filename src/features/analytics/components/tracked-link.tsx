"use client";

import Link from "next/link";
import * as React from "react";

import type { AnalyticsEvent } from "../events";
import { track } from "../track";

/**
 * TrackedLink — a `next/link` that fires a typed analytics event on click, then
 * navigates as normal (prefetch and all Link behavior preserved). Use for
 * tracked navigations from server-rendered lists (home shortcuts, related,
 * recently-viewed, search results).
 */
export function TrackedLink({
  event,
  onClick,
  ...props
}: React.ComponentProps<typeof Link> & { event: AnalyticsEvent }) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        track(event);
        onClick?.(e);
      }}
    />
  );
}
