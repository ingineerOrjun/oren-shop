import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { Client } from "pg";

import { PrismaClient } from "../src/generated/prisma/client";

/**
 * Database verification — schema introspection + Prisma client checks.
 * Run with `pnpm db:verify` after migrating and seeding. Read-only.
 */
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set.");

async function main() {
  const pg = new Client({ connectionString: url });
  await pg.connect();

  const tables = await pg.query(
    `select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1`,
  );
  const tableNames = tables.rows
    .map((r) => r.table_name)
    .filter((n) => n !== "_prisma_migrations");
  console.log(`TABLES (${tableNames.length}): ${tableNames.join(", ")}`);

  const q = async (sql: string) => (await pg.query(sql)).rows[0].c as number;
  const pks = await q(`select count(*)::int c from information_schema.table_constraints where table_schema='public' and constraint_type='PRIMARY KEY'`);
  const fks = await q(`select count(*)::int c from information_schema.table_constraints where table_schema='public' and constraint_type='FOREIGN KEY'`);
  const uniques = await q(`select count(*)::int c from information_schema.table_constraints where table_schema='public' and constraint_type='UNIQUE'`);
  const indexes = await q(`select count(*)::int c from pg_indexes where schemaname='public'`);
  console.log(`CONSTRAINTS: ${pks} PK, ${fks} FK, ${uniques} UNIQUE`);
  console.log(`INDEXES: ${indexes}`);

  const mig = await pg.query(`select migration_name from _prisma_migrations order by finished_at`);
  console.log(`MIGRATIONS: ${mig.rows.map((m) => m.migration_name).join(", ")}`);

  const counts: Record<string, number> = {};
  for (const t of ["Permission", "Role", "User", "Vendor", "Category"]) {
    const r = await pg.query(`select count(*)::int c from "${t}"`);
    counts[t] = r.rows[0].c;
  }
  console.log(`SEED ROWS: ${JSON.stringify(counts)}`);
  await pg.end();

  // Prisma client + relation joins (verifies the generated client end-to-end).
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  const adminRole = await prisma.role.findFirst({
    include: { permissions: { include: { permission: true } } },
  });
  console.log(
    `PRISMA CLIENT OK — role "${adminRole?.name}" joins ${adminRole?.permissions.length ?? 0} permissions`,
  );
  const rootCats = await prisma.category.findMany({
    where: { parentId: null },
    include: { children: true },
  });
  console.log(
    `SELF-RELATION OK — ${rootCats.length} root categories (e.g. "${rootCats[0]?.name}" → ${rootCats[0]?.children.length ?? 0} children)`,
  );
  await prisma.$disconnect();

  console.log("VERIFICATION_PASSED");
}

main().catch((e) => {
  console.error("VERIFICATION_FAILED:", e.message);
  process.exit(1);
});
