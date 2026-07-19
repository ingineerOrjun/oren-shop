import type { Metadata } from "next";
import Link from "next/link";

import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { ActiveFilters } from "@/features/catalog/components/active-filters";
import { CatalogFilters } from "@/features/catalog/components/catalog-filters";
import { CatalogPagination } from "@/features/catalog/components/catalog-pagination";
import { CatalogProductGrid } from "@/features/catalog/components/catalog-product-grid";
import { FiltersSheet } from "@/features/catalog/components/filters-sheet";
import { SortControl } from "@/features/catalog/components/sort-control";
import {
  buildCatalogHref,
  hasActiveFilters,
  parseCatalogParams,
  productRepository,
} from "@/features/catalog";
import {
  categoryCanonical,
  generateStaticMetadata,
  itemListLd,
  JsonLd,
  SITE_URL,
} from "@/features/seo";

const PER_PAGE = 12;
const BASE = "/products";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const state = parseCatalogParams(await searchParams);
  const { canonical, robots } = categoryCanonical({
    basePath: BASE,
    page: state.page,
    hasActiveFilters: hasActiveFilters(state),
  });
  return generateStaticMetadata({
    title: "All products",
    description: "Browse every product at Oren Shop — cash on delivery across Nepal.",
    path: canonical,
    robots,
  });
}

export default async function AllProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const state = parseCatalogParams(await searchParams);

  const [result, facets] = await Promise.all([
    productRepository.list({
      brandSlugs: state.brands.length ? state.brands : undefined,
      minPriceInPaisa: state.minPriceRupees != null ? state.minPriceRupees * 100 : undefined,
      maxPriceInPaisa: state.maxPriceRupees != null ? state.maxPriceRupees * 100 : undefined,
      inStockOnly: state.inStockOnly,
      sort: state.sort,
      page: state.page,
      perPage: PER_PAGE,
    }),
    productRepository.getFacets(),
  ]);

  const totalPages = Math.max(1, Math.ceil(result.total / PER_PAGE));
  const activeCount =
    state.brands.length +
    (state.inStockOnly ? 1 : 0) +
    (state.minPriceRupees != null || state.maxPriceRupees != null ? 1 : 0);

  const breadcrumbItems = [{ label: "Home", href: "/" }, { label: "All products" }];

  return (
    <main className="py-6 md:py-8">
      <JsonLd data={itemListLd(result.items, (s) => `${SITE_URL}/p/${s}`)} />
      <Container>
        <Breadcrumb items={breadcrumbItems} />

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.01em] md:text-3xl">All products</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {result.total} {result.total === 1 ? "product" : "products"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FiltersSheet basePath={BASE} state={state} facets={facets} activeCount={activeCount} />
            <SortControl basePath={BASE} state={state} />
          </div>
        </div>

        <div className="mt-6 flex gap-8">
          <aside className="hidden w-60 shrink-0 lg:block">
            <CatalogFilters basePath={BASE} state={state} facets={facets} />
          </aside>

          <div className="min-w-0 flex-1">
            <ActiveFilters basePath={BASE} state={state} facets={facets} />

            {result.items.length === 0 ? (
              <EmptyState
                title="No products match these filters"
                description="Try removing a filter to see more."
                action={
                  hasActiveFilters(state) ? (
                    <Link
                      href={buildCatalogHref(BASE, { sort: state.sort, page: 1, brands: [], inStockOnly: false })}
                      className="text-sm font-medium text-brand-text hover:underline"
                    >
                      Clear all filters
                    </Link>
                  ) : undefined
                }
              />
            ) : (
              <div className="mt-4 flex flex-col gap-8">
                <CatalogProductGrid products={result.items} />
                <CatalogPagination basePath={BASE} state={state} totalPages={totalPages} />
              </div>
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
