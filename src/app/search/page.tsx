import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/ui/container";
import { EmptyState } from "@/components/ui/empty-state";
import { CatalogProductGrid } from "@/features/catalog/components/catalog-product-grid";
import { TrackedGrid, TrackEvent } from "@/features/analytics";
import { searchParamsSchema, searchRepository } from "@/features/search";
import { POPULAR_SEARCHES } from "@/features/search/lib/recent";
import { generateSearchMetadata } from "@/features/seo";

const PER_PAGE = 24;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const sp = await searchParams;
  const { q } = searchParamsSchema.parse({ q: sp.q, page: sp.page });
  return generateSearchMetadata(q);
}

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const { q, page } = searchParamsSchema.parse({ q: sp.q, page: sp.page });

  const result = q
    ? await searchRepository.search(q, { page, perPage: PER_PAGE })
    : { items: [], total: 0, page, perPage: PER_PAGE, query: "" };

  const totalPages = Math.max(1, Math.ceil(result.total / PER_PAGE));

  return (
    <main className="py-6 md:py-8">
      <Container>
        <h1 className="text-2xl font-bold tracking-[-0.01em] md:text-3xl">
          {q ? <>Results for “{q}”</> : "Search"}
        </h1>
        {q && (
          <p className="mt-1 text-sm text-muted-foreground">
            {result.total} {result.total === 1 ? "result" : "results"}
          </p>
        )}

        {q && (
          <TrackEvent
            event={{
              name: "search_performed",
              query_length: q.length,
              has_results: result.total > 0,
              result_count: result.total,
            }}
          />
        )}
        {q && result.total === 0 && (
          <TrackEvent event={{ name: "zero_results", query_length: q.length }} />
        )}

        <div className="mt-6">
          {!q ? (
            <EmptyState
              title="Search for products"
              description="Find electronics, fashion, home, and more."
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  {POPULAR_SEARCHES.map((term) => (
                    <Link
                      key={term}
                      href={`/search?q=${encodeURIComponent(term)}`}
                      className="rounded-full border border-border bg-muted px-3 py-1 text-sm hover:bg-accent"
                    >
                      {term}
                    </Link>
                  ))}
                </div>
              }
            />
          ) : result.items.length === 0 ? (
            <EmptyState
              title={`No results for “${q}”`}
              description="Try a different spelling or a more general term."
              action={
                <div className="flex flex-col items-center gap-3">
                  <div className="flex flex-wrap justify-center gap-2">
                    {POPULAR_SEARCHES.map((term) => (
                      <Link
                        key={term}
                        href={`/search?q=${encodeURIComponent(term)}`}
                        className="rounded-full border border-border bg-muted px-3 py-1 text-sm hover:bg-accent"
                      >
                        {term}
                      </Link>
                    ))}
                  </div>
                  <Link href="/products" className="text-sm font-medium text-brand-text hover:underline">
                    Browse all products
                  </Link>
                </div>
              }
            />
          ) : (
            <div className="flex flex-col gap-8">
              <TrackedGrid event={{ name: "search_result_clicked", query_length: q.length }}>
                <CatalogProductGrid products={result.items} />
              </TrackedGrid>
              {totalPages > 1 && (
                <nav aria-label="Pagination" className="flex items-center justify-between">
                  <PageLink q={q} page={page - 1} disabled={page <= 1} rel="prev">
                    Previous
                  </PageLink>
                  <span className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                  </span>
                  <PageLink q={q} page={page + 1} disabled={page >= totalPages} rel="next">
                    Next
                  </PageLink>
                </nav>
              )}
            </div>
          )}
        </div>
      </Container>
    </main>
  );
}

function PageLink({
  q,
  page,
  disabled,
  rel,
  children,
}: {
  q: string;
  page: number;
  disabled: boolean;
  rel: "prev" | "next";
  children: React.ReactNode;
}) {
  const cls =
    "inline-flex h-10 items-center rounded-[10px] border border-input px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  if (disabled) return <span className={`${cls} pointer-events-none opacity-50`}>{children}</span>;
  return (
    <Link href={`/search?q=${encodeURIComponent(q)}&page=${page}`} rel={rel} className={cls}>
      {children}
    </Link>
  );
}
