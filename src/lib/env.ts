import { z } from "zod";

/**
 * Environment validation — fail fast on misconfiguration.
 *
 * Server-only module (imported by server code + `instrumentation.ts` at boot).
 * Never import from a Client Component: it reads server secrets. New env vars
 * are added to the schema here (and to `.env.example`) — one source of truth.
 */

const isUrl = (value: string) => {
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
};

export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine(isUrl, "DATABASE_URL must be a valid Postgres connection URL"),
  // Optional: error monitoring is off until a DSN is provided.
  SENTRY_DSN: z.string().optional(),
  // Future (validated as they're introduced): KHALTI_* (M2), BETTER_AUTH_* (M3),
  // R2_* / RESEND_API_KEY (later). See .env.example.
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/** Validate an env source (defaults to `process.env`). Throws a readable error. */
export function validateServerEnv(source: NodeJS.ProcessEnv = process.env): ServerEnv {
  const parsed = serverEnvSchema.safeParse(source);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `  • ${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("\n");
    throw new Error(
      `❌ Invalid environment variables:\n${issues}\n\nCheck your .env against .env.example.`,
    );
  }
  return parsed.data;
}

/** Validated, typed server environment. Import this instead of `process.env`. */
export const env = validateServerEnv();
