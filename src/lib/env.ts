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
  // Transactional email (M2-B3). Without RESEND_API_KEY the email service falls
  // back to a log provider (records sends, no network) — the pipeline still works.
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  // Admin gate (M2-B3, pre-auth). A shared secret until Better Auth RBAC (M3).
  // Unset in development falls back to a well-known dev token; unset in
  // production locks admin (fail closed).
  ADMIN_ACCESS_TOKEN: z.string().optional(),
  // Khalti gateway (M2-B4). Without KHALTI_SECRET_KEY the payment feature uses a
  // local mock gateway (sandbox pay/fail page) so the flow is fully verifiable
  // without live credentials. `KHALTI_BASE_URL` defaults to Khalti's API host.
  KHALTI_SECRET_KEY: z.string().optional(),
  KHALTI_BASE_URL: z.string().optional(),
  // Future (validated as introduced): KHALTI_* (M2), BETTER_AUTH_* (M3), R2_* (later).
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
