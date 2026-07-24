/**
 * Order date formatting — one place so account, admin, and emails read the same.
 * Formats server-side (these render in Server Components); `en-GB` gives an
 * unambiguous "19 Jul 2026" day-month-year that suits Nepal.
 */

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });
const DATE_TIME = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** "19 Jul 2026" */
export function formatOrderDate(iso: string): string {
  return DATE.format(new Date(iso));
}

/** "19 Jul 2026, 14:30" */
export function formatOrderDateTime(iso: string): string {
  return DATE_TIME.format(new Date(iso));
}
