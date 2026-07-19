"use client";

import * as React from "react";

import type { AnalyticsEvent } from "../events";
import { track } from "../track";

/** Product-grid click events: all carry `product_id` + `position`. */
type GridClickEvent = Extract<
  AnalyticsEvent,
  { name: "related_product_clicked" | "recently_viewed_clicked" | "search_result_clicked" }
>;

/** Distributive Omit so each union member keeps its own extra fields. */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/**
 * The serializable "seed" a Server Component passes in — the event minus the
 * `product_id`/`position` that only the client knows at click time. Passing a
 * plain object (not a function) keeps this RSC-boundary-safe.
 */
export type GridEventSeed = DistributiveOmit<GridClickEvent, "product_id" | "position">;

/**
 * TrackedGrid — fires a click event for product cards inside a server-rendered
 * grid, via a SINGLE delegated click listener (not one island per card). The
 * cards stay server components; only this thin wrapper hydrates.
 *
 * Cards must expose `data-product-id`. The client injects `product_id` and the
 * card's `position` into the provided `event` seed when a card is clicked.
 */
export function TrackedGrid({
  event,
  children,
}: {
  event: GridEventSeed;
  children: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>("[data-product-id]");
    if (!card || !ref.current?.contains(card)) return;
    const id = card.dataset.productId;
    if (!id) return;
    const cards = Array.from(ref.current.querySelectorAll<HTMLElement>("[data-product-id]"));
    const position = cards.indexOf(card);
    // Reattach the click-time fields to the seed to form a complete event.
    track({ ...event, product_id: id, position } as GridClickEvent);
  };

  return (
    <div ref={ref} onClickCapture={onClick}>
      {children}
    </div>
  );
}
