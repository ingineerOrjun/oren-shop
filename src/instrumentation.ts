/**
 * Next.js instrumentation — runs once at server startup.
 * Validates the environment at boot so misconfiguration fails immediately
 * (not on the first request that happens to touch a missing var).
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("@/lib/env");
  }
}
