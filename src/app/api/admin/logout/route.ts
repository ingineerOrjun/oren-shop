import { NextResponse } from "next/server";

import { clearAdminSession } from "@/features/admin/server/auth";

/** POST /api/admin/logout — end the admin session. */
export async function POST(): Promise<NextResponse> {
  await clearAdminSession();
  return NextResponse.json({ ok: true, data: null }, { headers: { "Cache-Control": "no-store" } });
}
