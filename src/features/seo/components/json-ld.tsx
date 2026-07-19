import * as React from "react";

/**
 * JsonLd — render a structured-data (schema.org) block.
 *
 * The single sanctioned use of `dangerouslySetInnerHTML`: it emits a
 * `<script type="application/ld+json">` from data WE construct (never user HTML).
 * `<` is escaped to `<` so no payload can break out of the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
