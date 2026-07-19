import "dotenv/config";

import { brandRepository, categoryRepository, productRepository, estimateDelivery } from "../src/features/catalog";

async function main() {
  const tree = await categoryRepository.getTree();
  console.log(`categories: ${tree.length} roots, e.g. "${tree[0]?.name}" → ${tree[0]?.children?.length ?? 0} children`);

  const brands = await brandRepository.list();
  console.log(`brands: ${brands.length} (${brands.map((b) => b.name).join(", ")})`);

  const newest = await productRepository.listNewest({ page: 1, perPage: 5 });
  console.log(`newest products: total ${newest.total}, page has ${newest.items.length}`);
  const p = newest.items[0];
  if (p) console.log(`  e.g. "${p.title}" — price ${p.priceInPaisa} paisa, inStock=${p.inStock}, img=${p.imageUrl.slice(0, 40)}...`);

  const audio = await categoryRepository.resolve("audio");
  const byCat = await productRepository.list({ categoryIds: audio?.descendantIds, perPage: 10, sort: "price_asc" });
  console.log(`category "audio": ${byCat.total} products (price_asc, first=${byCat.items[0]?.priceInPaisa})`);
  const facets = await productRepository.getFacets(audio?.descendantIds);
  console.log(`  facets: brands=[${facets.brands.map((b) => `${b.name}:${b.count}`).join(", ")}], price ${facets.priceMinPaisa}-${facets.priceMaxPaisa}`);

  const elec = await categoryRepository.resolve("electronics");
  const elecList = await productRepository.list({ categoryIds: elec?.descendantIds, perPage: 50 });
  console.log(`category "electronics" (subtree): ${elecList.total} products; breadcrumb=${elec?.ancestry.map((a) => a.name).join(" > ")}`);

  const detail = await productRepository.getBySlug("technova-smartphone-x1");
  console.log(`detail "${detail?.title}": ${detail?.variants.length} variants, ${detail?.options.length} option groups, price from ${detail?.priceInPaisa}`);
  console.log(`  options: ${detail?.options.map((o) => `${o.name}[${o.values.join("/")}]`).join(", ")}`);
  console.log(`  sample variant options: ${JSON.stringify(detail?.variants[0]?.options)}`);

  console.log(`delivery(Kathmandu): ${estimateDelivery("Kathmandu").label}; delivery(Pokhara): ${estimateDelivery("Pokhara").label}`);
  console.log("CATALOG_SMOKE_PASSED");
}

main()
  .catch((e) => {
    console.error("CATALOG_SMOKE_FAILED:", e);
    process.exit(1);
  });
