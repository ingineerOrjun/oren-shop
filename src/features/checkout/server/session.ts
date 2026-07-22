/**
 * Order access for guests.
 *
 * A guest order has no user to authenticate against, so viewing an order's
 * confirmation (which contains an address + phone) is gated by an httpOnly
 * cookie that lists the order numbers this browser created. This prevents
 * enumerating other people's orders by guessing order numbers. When accounts
 * land (M3), a logged-in owner is also authorized. Server-only.
 */

import { cookies } from "next/headers";

const COOKIE = "oren_orders";
const MAX_TRACKED = 20;
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

async function readList(): Promise<string[]> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

/** Record that this browser may view `orderNumber` (call right after creation). */
export async function grantOrderAccess(orderNumber: string): Promise<void> {
  const list = await readList();
  const next = [orderNumber, ...list.filter((n) => n !== orderNumber)].slice(0, MAX_TRACKED);
  (await cookies()).set(COOKIE, JSON.stringify(next), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** Whether this browser is authorized to view `orderNumber`. */
export async function canAccessOrder(orderNumber: string): Promise<boolean> {
  return (await readList()).includes(orderNumber);
}
