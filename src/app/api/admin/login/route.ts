import { NextResponse } from "next/server";
import { z } from "zod";

import { createAdminSession } from "@/features/admin/server/auth";

/**
 * POST /api/admin/login — exchange the admin token for a session cookie.
 * Foundation gate (shared secret) until Better Auth RBAC (M3). Never cached.
 */
const bodySchema = z.object({ token: z.string().min(1).max(200) });

export async function POST(request: Request): Promise<NextResponse> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: { code: "INVALID_REQUEST", message: "Token required." } }, { status: 422 });
  }

  const ok = await createAdminSession(parsed.data.token);
  if (!ok) {
    return NextResponse.json({ ok: false, error: { code: "INVALID_TOKEN", message: "Invalid admin token." } }, { status: 401 });
  }
  return NextResponse.json({ ok: true, data: null }, { headers: { "Cache-Control": "no-store" } });
}
