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

// Brands
const BRANDS = [
  { slug: "oren-basics", name: "Oren Basics" },
  { slug: "technova", name: "TechNova" },
  { slug: "himalayan-goods", name: "Himalayan Goods" },
  { slug: "astarte", name: "Astarte" },
  { slug: "everest-reads", name: "Everest Reads" },
  { slug: "peak-sport", name: "Peak Sport" },
];

interface SeedProduct {
  slug: string;
  title: string;
  category: string; // leaf category slug
  brand: string; // brand slug
  description: string;
  basePricePaisa: number;
  compareAtPaisa?: number;
  options?: { name: string; values: string[] }[];
  stockPerVariant: number;
  imageSeeds: string[];
}

// Representative Nepal catalog (expandable). Prices in paisa (Rs × 100).
const PRODUCTS: SeedProduct[] = [
  { slug: "technova-earbuds-pro", title: "TechNova Wireless Earbuds Pro", category: "audio", brand: "technova", description: "Active noise cancellation, 30-hour battery, USB-C.", basePricePaisa: 499900, compareAtPaisa: 699900, options: [{ name: "Color", values: ["Black", "White"] }], stockPerVariant: 40, imageSeeds: ["earbuds1", "earbuds2", "earbuds3"] },
  { slug: "technova-over-ear-headphones", title: "TechNova Over-Ear Headphones", category: "audio", brand: "technova", description: "Studio-grade sound with plush ear cushions.", basePricePaisa: 799900, options: [{ name: "Color", values: ["Black", "Blue"] }], stockPerVariant: 18, imageSeeds: ["headph1", "headph2"] },
  { slug: "technova-bluetooth-speaker", title: "TechNova Portable Bluetooth Speaker", category: "audio", brand: "technova", description: "Water-resistant, punchy bass, 12-hour playback.", basePricePaisa: 349900, compareAtPaisa: 399900, stockPerVariant: 25, imageSeeds: ["speaker1"] },
  { slug: "technova-smartphone-x1", title: "TechNova Smartphone X1 (128GB)", category: "mobiles", brand: "technova", description: "6.5\" AMOLED, 5000mAh, 50MP camera.", basePricePaisa: 3499900, compareAtPaisa: 3999900, options: [{ name: "Color", values: ["Midnight", "Silver"] }, { name: "Storage", values: ["128GB", "256GB"] }], stockPerVariant: 12, imageSeeds: ["phone1", "phone2", "phone3"] },
  { slug: "technova-power-bank-20000", title: "TechNova 20000mAh Power Bank", category: "mobiles", brand: "technova", description: "Fast-charge two devices at once.", basePricePaisa: 249900, stockPerVariant: 60, imageSeeds: ["powerbank1"] },
  { slug: "technova-laptop-air-14", title: "TechNova Laptop Air 14", category: "laptops", brand: "technova", description: "14\" IPS, 16GB RAM, 512GB SSD, all-day battery.", basePricePaisa: 8999900, compareAtPaisa: 9999900, options: [{ name: "RAM", values: ["8GB", "16GB"] }], stockPerVariant: 8, imageSeeds: ["laptop1", "laptop2"] },
  { slug: "oren-basics-cotton-tshirt", title: "Oren Basics Cotton T-Shirt", category: "mens-fashion", brand: "oren-basics", description: "Soft breathable everyday tee.", basePricePaisa: 89900, compareAtPaisa: 119900, options: [{ name: "Color", values: ["Black", "White", "Olive"] }, { name: "Size", values: ["S", "M", "L", "XL"] }], stockPerVariant: 30, imageSeeds: ["tshirt1", "tshirt2"] },
  { slug: "oren-basics-mens-hoodie", title: "Oren Basics Men's Hoodie", category: "mens-fashion", brand: "oren-basics", description: "Fleece-lined, relaxed fit.", basePricePaisa: 249900, options: [{ name: "Color", values: ["Grey", "Navy"] }, { name: "Size", values: ["M", "L", "XL"] }], stockPerVariant: 20, imageSeeds: ["hoodie1"] },
  { slug: "oren-basics-womens-kurti", title: "Oren Basics Women's Kurti", category: "womens-fashion", brand: "oren-basics", description: "Printed cotton kurti for daily wear.", basePricePaisa: 159900, compareAtPaisa: 199900, options: [{ name: "Size", values: ["S", "M", "L"] }], stockPerVariant: 22, imageSeeds: ["kurti1", "kurti2"] },
  { slug: "oren-basics-kids-tshirt", title: "Oren Basics Kids Graphic T-Shirt", category: "kids-fashion", brand: "oren-basics", description: "Fun prints, gentle on skin.", basePricePaisa: 69900, options: [{ name: "Size", values: ["2-3Y", "4-5Y", "6-7Y"] }], stockPerVariant: 25, imageSeeds: ["kidtee1"] },
  { slug: "himalayan-electric-kettle", title: "Himalayan Electric Kettle 1.8L", category: "home-kitchen", brand: "himalayan-goods", description: "Fast-boil stainless steel kettle.", basePricePaisa: 249900, stockPerVariant: 15, imageSeeds: ["kettle1", "kettle2"] },
  { slug: "himalayan-nonstick-pan", title: "Himalayan Non-Stick Frying Pan 28cm", category: "home-kitchen", brand: "himalayan-goods", description: "Even heat, easy clean.", basePricePaisa: 149900, compareAtPaisa: 189900, stockPerVariant: 3, imageSeeds: ["pan1"] },
  { slug: "himalayan-steel-water-bottle", title: "Himalayan Insulated Water Bottle 750ml", category: "home-kitchen", brand: "himalayan-goods", description: "Keeps drinks cold 24h / hot 12h.", basePricePaisa: 129900, options: [{ name: "Color", values: ["Steel", "Black", "Teal"] }], stockPerVariant: 40, imageSeeds: ["bottle1"] },
  { slug: "himalayan-led-desk-lamp", title: "Himalayan Minimal LED Desk Lamp", category: "home-kitchen", brand: "himalayan-goods", description: "Three brightness modes, USB powered.", basePricePaisa: 189900, stockPerVariant: 0, imageSeeds: ["lamp1"] },
  { slug: "astarte-vitamin-c-serum", title: "Astarte Vitamin C Face Serum", category: "beauty", brand: "astarte", description: "Brightening serum with hyaluronic acid.", basePricePaisa: 129900, compareAtPaisa: 159900, stockPerVariant: 50, imageSeeds: ["serum1"] },
  { slug: "astarte-moisturizer", title: "Astarte Daily Moisturizer SPF 30", category: "beauty", brand: "astarte", description: "Lightweight hydration with sun protection.", basePricePaisa: 99900, stockPerVariant: 35, imageSeeds: ["cream1"] },
  { slug: "everest-nepali-cookbook", title: "The Everest Nepali Cookbook", category: "books", brand: "everest-reads", description: "120 authentic Nepali recipes.", basePricePaisa: 79900, stockPerVariant: 45, imageSeeds: ["book1"] },
  { slug: "everest-himalayan-trek-guide", title: "Himalayan Trekking Guide 2026", category: "books", brand: "everest-reads", description: "Routes, permits, and tips for every trail.", basePricePaisa: 89900, compareAtPaisa: 109900, stockPerVariant: 30, imageSeeds: ["book2"] },
  { slug: "peak-yoga-mat", title: "Peak Sport Non-Slip Yoga Mat", category: "sports", brand: "peak-sport", description: "6mm cushioned, carry strap included.", basePricePaisa: 149900, options: [{ name: "Color", values: ["Purple", "Grey"] }], stockPerVariant: 28, imageSeeds: ["yoga1"] },
  { slug: "peak-dumbbell-set", title: "Peak Sport Adjustable Dumbbell Set", category: "sports", brand: "peak-sport", description: "2.5–10kg adjustable pair.", basePricePaisa: 599900, stockPerVariant: 10, imageSeeds: ["dumbbell1"] },
  { slug: "peak-football", title: "Peak Sport Match Football (Size 5)", category: "sports", brand: "peak-sport", description: "Durable stitched match ball.", basePricePaisa: 129900, stockPerVariant: 40, imageSeeds: ["football1"] },
  { slug: "oren-wooden-blocks", title: "Oren Wooden Building Blocks (50 pcs)", category: "toys", brand: "oren-basics", description: "Non-toxic hardwood blocks.", basePricePaisa: 149900, stockPerVariant: 20, imageSeeds: ["blocks1"] },
  { slug: "oren-remote-car", title: "Oren Remote Control Car", category: "toys", brand: "oren-basics", description: "2.4GHz, rechargeable, all-terrain.", basePricePaisa: 249900, compareAtPaisa: 299900, options: [{ name: "Color", values: ["Red", "Blue"] }], stockPerVariant: 15, imageSeeds: ["rccar1"] },
  { slug: "himalayan-basmati-rice-5kg", title: "Himalayan Basmati Rice 5kg", category: "groceries", brand: "himalayan-goods", description: "Premium long-grain aromatic rice.", basePricePaisa: 129900, stockPerVariant: 100, imageSeeds: ["rice1"] },
  { slug: "himalayan-tea-sampler", title: "Himalayan Tea Sampler Box", category: "groceries", brand: "himalayan-goods", description: "Six single-origin Nepali teas.", basePricePaisa: 89900, compareAtPaisa: 99900, stockPerVariant: 2, imageSeeds: ["tea1"] },
];

/** Cartesian product of option value lists → array of value combinations. */
function cartesian(options: { name: string; values: string[] }[]): string[][] {
  if (options.length === 0) return [[]];
  return options.reduce<string[][]>(
    (acc, opt) => acc.flatMap((combo) => opt.values.map((v) => [...combo, v])),
    [[]],
  );
}

async function seedCatalog(vendorId: string) {
  // Brands (idempotent)
  for (const b of BRANDS) {
    await db.brand.upsert({ where: { slug: b.slug }, update: { name: b.name }, create: b });
  }
  const brandBySlug = new Map((await db.brand.findMany()).map((b) => [b.slug, b.id]));
  const categoryBySlug = new Map((await db.category.findMany()).map((c) => [c.slug, c.id]));

  for (const p of PRODUCTS) {
    const categoryId = categoryBySlug.get(p.category);
    const brandId = brandBySlug.get(p.brand);
    if (!categoryId || !brandId) throw new Error(`Missing category/brand for ${p.slug}`);

    // Denormalized aggregates (all seed variants share base price/stock).
    const aggregates = {
      minPriceInPaisa: p.basePricePaisa,
      minCompareAtPaisa: p.compareAtPaisa ?? null,
      inStock: p.stockPerVariant > 0,
    };
    const product = await db.product.upsert({
      where: { slug: p.slug },
      update: { title: p.title, description: p.description, categoryId, brandId, status: "ACTIVE", publishedAt: new Date(2026, 6, 1), ...aggregates },
      create: { slug: p.slug, title: p.title, description: p.description, vendorId, categoryId, brandId, status: "ACTIVE", publishedAt: new Date(2026, 6, 1), ...aggregates },
    });

    // Idempotent re-seed of this product's children.
    await db.productVariant.deleteMany({ where: { productId: product.id } });
    await db.productOption.deleteMany({ where: { productId: product.id } });
    await db.productImage.deleteMany({ where: { productId: product.id } });

    // Product-level images
    await db.productImage.createMany({
      data: p.imageSeeds.map((seed, i) => ({
        productId: product.id,
        url: `https://picsum.photos/seed/${seed}/800/1000`,
        alt: `${p.title} image ${i + 1}`,
        position: i,
      })),
    });

    // Options + values → value id lookup
    const valueIdByKey = new Map<string, string>(); // `${optionName}:${value}` → id
    const options = p.options ?? [];
    for (const [oi, opt] of options.entries()) {
      const option = await db.productOption.create({ data: { productId: product.id, name: opt.name, position: oi } });
      for (const [vi, value] of opt.values.entries()) {
        const ov = await db.productOptionValue.create({ data: { optionId: option.id, value, position: vi } });
        valueIdByKey.set(`${opt.name}:${value}`, ov.id);
      }
    }

    // Variants = cartesian product of option values (or a single default variant)
    const combos = cartesian(options);
    for (const [ci, combo] of combos.entries()) {
      const suffix = combo.length ? combo.map((v) => v.toLowerCase().replace(/[^a-z0-9]+/g, "")).join("-") : "default";
      const variant = await db.productVariant.create({
        data: {
          productId: product.id,
          vendorId,
          sku: `${p.slug}-${suffix}`,
          priceInPaisa: p.basePricePaisa,
          compareAtPriceInPaisa: p.compareAtPaisa,
          stockOnHand: p.stockPerVariant,
          isDefault: ci === 0,
          optionValues: {
            create: combo.map((value, idx) => ({ optionValueId: valueIdByKey.get(`${options[idx].name}:${value}`)! })),
          },
        },
      });
      // Initial stock via the ledger (source of truth), if any.
      if (p.stockPerVariant > 0) {
        await db.inventoryMovement.create({
          data: { variantId: variant.id, delta: p.stockPerVariant, reason: "PURCHASE", note: "Initial seed stock" },
        });
      }
    }
  }

  return {
    brands: await db.brand.count(),
    products: await db.product.count(),
    variants: await db.productVariant.count(),
    images: await db.productImage.count(),
  };
}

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
  const vendor = await db.vendor.upsert({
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

  // 6) Catalog (brands, products, variants, images, inventory)
  const catalog = await seedCatalog(vendor.id);

  const counts = {
    permissions: await db.permission.count(),
    roles: await db.role.count(),
    users: await db.user.count(),
    vendors: await db.vendor.count(),
    categories: await db.category.count(),
    ...catalog,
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
