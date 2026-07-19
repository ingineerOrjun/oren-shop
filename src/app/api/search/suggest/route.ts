import { NextResponse } from "next/server";

import { searchRepository, suggestParamsSchema } from "@/features/search";

/**
 * GET /api/search/suggest?q= — instant search suggestions (products + categories).
 * Input validated with zod; queries are parameterized (injection-safe).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = suggestParamsSchema.safeParse({ q: searchParams.get("q") ?? "" });

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "INVALID_QUERY", message: "Invalid search query" } },
      { status: 422 },
    );
  }

  const suggestions = await searchRepository.suggest(parsed.data.q);
  return NextResponse.json(
    { ok: true, data: suggestions },
    { headers: { "Cache-Control": "public, max-age=15, stale-while-revalidate=30" } },
  );
}
