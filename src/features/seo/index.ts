/**
 * SEO feature — public API. Server/pure only (no client code), so pages and
 * metadata routes import from here. The single home for all SEO logic.
 */

export {
  SITE_NAME,
  SITE_URL,
  SITE_TAGLINE,
  absoluteUrl,
  CURRENCY,
  LOCALE,
} from "./constants";

export { JsonLd } from "./components/json-ld";

export {
  generateStaticMetadata,
  generateProductMetadata,
  generateCategoryMetadata,
  generateCollectionMetadata,
  generateSearchMetadata,
} from "./lib/metadata";

export { categoryCanonical } from "./lib/canonical";

export {
  organizationLd,
  websiteLd,
  breadcrumbListLd,
  itemListLd,
  collectionPageLd,
  productLd,
} from "./lib/structured-data";

export { buildSitemap } from "./server/sitemap";
export { buildRobots } from "./server/robots";
