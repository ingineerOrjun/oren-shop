import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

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
  categoryRepository,
  hasActiveFilters,
  parseCatalogParams,
  productRepository,
} from "@/features/catalog";
import { TrackEvent } from "@/features/analytics";
import {
  breadcrumbListLd,
  generateCategoryMetadata,
  itemListLd,
  JsonLd,
  SITE_URL,
} from "@/features/seo";

const PER_PAGE = 12;
const SITE = SITE_URL;

type Params = Promise<{ slug: string[] }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function resolveFromParams(slug: string[]) {
  const targetSlug = slug[slug.length - 1];
  return categoryRepository.resolve(targetSlug);
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}): Promise<Metadata> {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await resolveFromParams(slug);
  if (!category) return { title: "Category not found", robots: { index: false, follow: false } };
  const state = parseCatalogParams(sp);
  return generateCategoryMetadata(category.node, {
    basePath: `/c/${slug.join("/")}`,
    page: state.page,
    hasActiveFilters: hasActiveFilters(state),
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = await resolveFromParams(slug);
  if (!category) notFound();

  const state = parseCatalogParams(sp);
  const basePath = `/c/${slug.join("/")}`;

  const [result, facets] = await Promise.all([
    productRepository.list({
      categoryIds: category.descendantIds,
      brandSlugs: state.brands.length ? state.brands : undefined,
      minPriceInPaisa: state.minPriceRupees != null ? state.minPriceRupees * 100 : undefined,
      maxPriceInPaisa: state.maxPriceRupees != null ? state.maxPriceRupees * 100 : undefined,
      inStockOnly: state.inStockOnly,
      sort: state.sort,
      page: state.page,
      perPage: PER_PAGE,
    }),
    productRepository.getFacets(category.descendantIds),
  ]);

  const totalPages = Math.max(1, Math.ceil(result.total / PER_PAGE));
  const activeCount =
    state.brands.length + (state.inStockOnly ? 1 : 0) + (state.minPriceRupees != null || state.maxPriceRupees != null ? 1 : 0);

  const breadcrumbItems = [
    { label: "Home", href: "/" },
    ...category.ancestry.map((a, i) => ({
      label: a.name,
      href: i === category.ancestry.length - 1
        ? undefined
        : `/c/${category.ancestry.slice(0, i + 1).map((x) => x.slug).join("/")}`,
    })),
  ];

  return (
    <main className="py-6 md:py-8">
      <JsonLd
        data={[
          breadcrumbListLd(
            breadcrumbItems.map((c) => ({ name: c.label, url: `${SITE}${c.href ?? basePath}` })),
          ),
          itemListLd(result.items, (s) => `${SITE}/p/${s}`),
        ]}
      />
      <TrackEvent
        event={{
          name: "category_viewed",
          category_slug: category.node.slug,
          result_count: result.total,
          page: state.page,
        }}
      />
      <Container>
        <Breadcrumb items={breadcrumbItems} />

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.01em] md:text-3xl">{category.node.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {result.total} {result.total === 1 ? "product" : "products"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FiltersSheet basePath={basePath} state={state} facets={facets} activeCount={activeCount} />
            <SortControl basePath={basePath} state={state} />
          </div>
        </div>

        <div className="mt-6 flex gap-8">
          <aside className="hidden w-60 shrink-0 lg:block">
            <CatalogFilters basePath={basePath} state={state} facets={facets} />
          </aside>

          <div className="min-w-0 flex-1">
            <ActiveFilters basePath={basePath} state={state} facets={facets} />

            {result.items.length === 0 ? (
              <EmptyState
                title={hasActiveFilters(state) ? "No products match these filters" : "No products here yet"}
                description={
                  hasActiveFilters(state)
                    ? "Try removing a filter to see more."
                    : "Check back soon — we're adding products to this category."
                }
                action={
                  hasActiveFilters(state) ? (
                    <Link
                      href={buildCatalogHref(basePath, { sort: state.sort, page: 1, brands: [], inStockOnly: false })}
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
                <CatalogPagination basePath={basePath} state={state} totalPages={totalPages} />
              </div>
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}
