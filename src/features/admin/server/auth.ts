/**
 * Admin gate (foundation) — a shared-secret guard until Better Auth RBAC (M3).
 *
 * There is no auth system yet, so admin routes are protected by a token: the
 * operator signs in with `ADMIN_ACCESS_TOKEN`, which is stored in an httpOnly
 * cookie and compared server-side on every admin request. In development the
 * token defaults to a well-known dev value so the panel is usable; in production
 * an unset token locks admin entirely (fail closed). Server-only.
 *
 * This is deliberately minimal (documented as tech debt): M3 replaces it with
 * real authentication + role/permission checks (the RBAC tables already exist).
 */

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { env } from "@/lib/env";

const ADMIN_COOKIE = "oren_admin";
const SESSION_SECONDS = 60 * 60 * 8; // 8h working session

/** The configured admin secret, or null when admin is locked (prod without a token). */
function adminSecret(): string | null {
  if (env.ADMIN_ACCESS_TOKEN) return env.ADMIN_ACCESS_TOKEN;
  if (process.env.NODE_ENV !== "production") return "oren-dev-admin";
  return null;
}

/** Whether the current request carries a valid admin session. */
export async function isAdmin(): Promise<boolean> {
  const secret = adminSecret();
  if (!secret) return false;
  const cookie = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(cookie) && cookie === secret;
}

/** Validate a submitted token and, if correct, start an admin session. */
export async function createAdminSession(token: string): Promise<boolean> {
  const secret = adminSecret();
  if (!secret || token !== secret) return false;
  (await cookies()).set(ADMIN_COOKIE, secret, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return true;
}

/** End the admin session. */
export async function clearAdminSession(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
}

/** Guard for admin pages — redirects to the login page when not authenticated. */
export async function requireAdminPage(): Promise<void> {
  if (!(await isAdmin())) redirect("/admin/login");
}
