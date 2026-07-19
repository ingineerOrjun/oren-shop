import "dotenv/config";

import { searchRepository } from "../src/features/search";

async function main() {
  const earbuds = await searchRepository.search("earbuds");
  console.log(`"earbuds": ${earbuds.total} results, top="${earbuds.items[0]?.title}"`);

  const typo = await searchRepository.search("kettel"); // misspelled "kettle"
  console.log(`"kettel" (typo): ${typo.total} results, top="${typo.items[0]?.title}"`);

  const backpack = await searchRepository.search("water resistant bag");
  console.log(`"water resistant bag": ${backpack.total} results, top="${backpack.items[0]?.title}"`);

  const suggest = await searchRepository.suggest("head");
  console.log(`suggest "head": ${suggest.products.length} products (${suggest.products.map((p) => p.title).join(", ")}), ${suggest.categories.length} categories`);

  const none = await searchRepository.search("zzzznomatch");
  console.log(`"zzzznomatch": ${none.total} results (zero-results path)`);

  console.log("SEARCH_SMOKE_PASSED");
}

main().catch((e) => {
  console.error("SEARCH_SMOKE_FAILED:", e.message);
  process.exit(1);
});
