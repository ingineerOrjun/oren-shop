/**
 * Guest cart session — the identity that ties an anonymous browser to its cart
 * row (`Cart.sessionToken`).
 *
 * The token lives in an **httpOnly** cookie: JavaScript can't read it (so it
 * can't leak via XSS), and it's sent automatically with same-origin API calls.
 * When a user authenticates (M3) their `userId` cart takes over and the guest
 * cart is merged + the cookie cleared (see `mergeGuestIntoUser`).
 *
 * Server-only — imported by route handlers/actions, never the client.
 */

import { cookies } from "next/headers";

const COOKIE = "oren_cart";
/** 60 days — long enough that a returning shopper keeps their cart. */
const MAX_AGE_SECONDS = 60 * 60 * 24 * 60;

/** A fresh, unguessable guest token. */
export function generateCartToken(): string {
  return crypto.randomUUID();
}

/** The current guest token from the request cookie, or null. */
export async function readCartToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(COOKIE)?.value ?? null;
}

/** Persist the guest token as an httpOnly cookie on the response. */
export async function writeCartToken(token: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

/** Remove the guest cookie (e.g. after merging into a user cart). */
export async function clearCartToken(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}
