import { describe, expect, it } from "vitest";

import { validateServerEnv } from "./env";

describe("validateServerEnv", () => {
  it("accepts a valid environment", () => {
    const env = validateServerEnv({
      NODE_ENV: "production",
      DATABASE_URL: "postgresql://u:p@host:5432/db?schema=public",
    } as NodeJS.ProcessEnv);
    expect(env.NODE_ENV).toBe("production");
    expect(env.DATABASE_URL).toContain("postgresql://");
  });

  it("defaults NODE_ENV to development", () => {
    const env = validateServerEnv({ DATABASE_URL: "postgresql://u:p@h:5432/d" } as NodeJS.ProcessEnv);
    expect(env.NODE_ENV).toBe("development");
  });

  it("throws a readable error when DATABASE_URL is missing", () => {
    expect(() => validateServerEnv({} as NodeJS.ProcessEnv)).toThrowError(/DATABASE_URL/);
  });

  it("rejects a malformed DATABASE_URL", () => {
    expect(() =>
      validateServerEnv({ DATABASE_URL: "not-a-url" } as NodeJS.ProcessEnv),
    ).toThrowError(/valid Postgres connection URL/);
  });

  it("rejects an invalid NODE_ENV", () => {
    expect(() =>
      validateServerEnv({ NODE_ENV: "staging", DATABASE_URL: "postgresql://u:p@h:5432/d" } as unknown as NodeJS.ProcessEnv),
    ).toThrow();
  });
});
