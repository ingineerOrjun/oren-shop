/**
 * Payment request validation (zod). The gateway callback carries a `pidx` we
 * verify server-side; the mock sandbox carries a pidx + outcome. Ids are charset/
 * length-bounded (Prisma is already parameterized).
 */

import { z } from "zod";

const token = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid identifier");

/** Khalti return/callback query (we only rely on pidx; the rest is untrusted). */
export const callbackQuerySchema = z.object({ pidx: token });

/** Mock sandbox "pay/cancel" action. */
export const mockCompleteSchema = z.object({
  pidx: token,
  outcome: z.enum(["success", "cancel"]),
});

export type CallbackQuery = z.infer<typeof callbackQuerySchema>;
export type MockCompleteInput = z.infer<typeof mockCompleteSchema>;
