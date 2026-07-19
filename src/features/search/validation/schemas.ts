import { z } from "zod";

/** Validate untrusted search input at the boundary (route + suggest API). */

export const searchParamsSchema = z.object({
  q: z.string().trim().max(100).default(""),
  page: z.coerce.number().int().min(1).catch(1),
});

export const suggestParamsSchema = z.object({
  q: z.string().trim().max(100).default(""),
});

export type SearchParamsInput = z.infer<typeof searchParamsSchema>;
