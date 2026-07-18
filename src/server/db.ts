import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { env } from "@/lib/env";

// Prisma 7 uses driver adapters: the connection string is provided at runtime.
// `env` is validated (zod) — DATABASE_URL is guaranteed present and URL-shaped.
const connectionString = env.DATABASE_URL;

// Single PrismaClient across hot reloads in dev (Next.js re-imports modules,
// which would otherwise open a new connection pool on every change).
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
