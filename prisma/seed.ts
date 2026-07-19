import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env.");
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

// Base RBAC permissions (extend as features land).
const PERMISSIONS: Array<{ key: string; description: string }> = [
  { key: "product:read", description: "View products" },
  { key: "product:create", description: "Create products" },
  { key: "product:update", description: "Edit products" },
  { key: "product:delete", description: "Archive/delete products" },
  { key: "inventory:read", description: "View inventory" },
  { key: "inventory:adjust", description: "Adjust stock" },
  { key: "order:read", description: "View orders" },
  { key: "order:update", description: "Update order status" },
  { key: "order:refund", description: "Refund orders" },
  { key: "coupon:manage", description: "Manage coupons" },
  { key: "review:moderate", description: "Moderate reviews" },
  { key: "user:read", description: "View users" },
  { key: "user:update", description: "Edit users" },
  { key: "role:manage", description: "Manage roles & permissions" },
  { key: "vendor:manage", description: "Manage vendors & payouts" },
  { key: "report:read", description: "View reports & analytics" },
  { key: "audit:read", description: "View audit logs" },
  { key: "settings:manage", description: "Manage store settings" },
];

// Role → permission keys. "*" grants everything.
const ROLES: Array<{ key: string; name: string; description: string; perms: string[] | "*" }> = [
  { key: "admin", name: "Administrator", description: "Full access", perms: "*" },
  {
    key: "staff",
    name: "Staff",
    description: "Day-to-day operations",
    perms: [
      "product:read", "product:create", "product:update",
      "inventory:read", "inventory:adjust",
      "order:read", "order:update",
      "review:moderate", "report:read",
    ],
  },
  { key: "customer", name: "Customer", description: "Storefront shopper", perms: [] },
];

// Top-level categories, each with optional children (attribute of nesting).
const CATEGORIES: Array<{ slug: string; name: string; children?: Array<{ slug: string; name: string }> }> = [
  { slug: "electronics", name: "Electronics", children: [
    { slug: "mobiles", name: "Mobiles" },
    { slug: "laptops", name: "Laptops" },
    { slug: "audio", name: "Audio & Headphones" },
  ]},
  { slug: "fashion", name: "Fashion", children: [
    { slug: "mens-fashion", name: "Men" },
    { slug: "womens-fashion", name: "Women" },
    { slug: "kids-fashion", name: "Kids" },
  ]},
  { slug: "home-kitchen", name: "Home & Kitchen" },
  { slug: "beauty", name: "Beauty & Personal Care" },
  { slug: "books", name: "Books" },
  { slug: "sports", name: "Sports & Outdoors" },
  { slug: "toys", name: "Toys & Games" },
  { slug: "groceries", name: "Groceries" },
];

async function main() {
  // 1) Permissions
  for (const p of PERMISSIONS) {
    await db.permission.upsert({
      where: { key: p.key },
      update: { description: p.description },
      create: p,
    });
  }
  const allPermissions = await db.permission.findMany();

  // 2) Roles + role↔permission links
  for (const r of ROLES) {
    const role = await db.role.upsert({
      where: { key: r.key },
      update: { name: r.name, description: r.description },
      create: { key: r.key, name: r.name, description: r.description },
    });
    const permIds =
      r.perms === "*"
        ? allPermissions.map((p) => p.id)
        : allPermissions.filter((p) => (r.perms as string[]).includes(p.key)).map((p) => p.id);
    if (permIds.length) {
      await db.rolePermission.createMany({
        data: permIds.map((permissionId) => ({ roleId: role.id, permissionId })),
        skipDuplicates: true,
      });
    }
  }

  // 3) Admin user (credentials are managed by Better Auth in M3)
  const adminRole = await db.role.findUniqueOrThrow({ where: { key: "admin" } });
  const admin = await db.user.upsert({
    where: { email: "admin@orenshop.com" },
    update: {},
    create: { email: "admin@orenshop.com", name: "Oren Admin", emailVerified: true },
  });
  await db.userRole.createMany({
    data: [{ userId: admin.id, roleId: adminRole.id }],
    skipDuplicates: true,
  });

  // 4) House vendor (single seller at launch)
  await db.vendor.upsert({
    where: { slug: "oren" },
    update: { name: "Oren Shop" },
    create: { slug: "oren", name: "Oren Shop" },
  });

  // 5) Category tree
  for (const [i, c] of CATEGORIES.entries()) {
    const parent = await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, position: i },
      create: { slug: c.slug, name: c.name, position: i },
    });
    if (c.children) {
      for (const [j, child] of c.children.entries()) {
        await db.category.upsert({
          where: { slug: child.slug },
          update: { name: child.name, position: j, parentId: parent.id },
          create: { slug: child.slug, name: child.name, position: j, parentId: parent.id },
        });
      }
    }
  }

  const counts = {
    permissions: await db.permission.count(),
    roles: await db.role.count(),
    users: await db.user.count(),
    vendors: await db.vendor.count(),
    categories: await db.category.count(),
  };
  console.log("✅ Seed complete:", counts);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
