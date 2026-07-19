import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { CatalogProductGrid } from "@/features/catalog/components/catalog-product-grid";
import { categoryRepository, productRepository } from "@/features/catalog";
import { TrackedLink } from "@/features/analytics";
import { generateStaticMetadata } from "@/features/seo";

// Rendered dynamically over cached repository data (see features/performance).
// force-dynamic keeps the build DB-independent (CI-safe); the repo cache
// (unstable_cache) gives near-static TTFB. See RENDER_POLICIES.
export const dynamic = "force-dynamic";

export const metadata = generateStaticMetadata({
  title: "Online shopping in Nepal",
  path: "/",
});

export default async function HomePage() {
  const [categories, newArrivals] = await Promise.all([
    categoryRepository.getTree(),
    productRepository.listNewest({ perPage: 8 }),
  ]);

  return (
    <main className="flex flex-col gap-12 py-8 md:gap-16 md:py-12">
      {/* Hero — text-based for an instant LCP (no image request). */}
      <Container>
        <section className="overflow-hidden rounded-2xl border bg-gradient-to-br from-accent to-background p-8 md:p-14">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.04em] text-brand-text">
              Oren Shop
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-[-0.02em] md:text-5xl md:leading-[1.1]">
              Everything you need, delivered across Nepal.
            </h1>
            <p className="mt-4 text-base text-muted-foreground md:text-lg">
              Electronics, fashion, home and more — with cash on delivery, genuine products, and
              fast shipping.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/products">
                  Shop now <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/c/electronics">Browse electronics</Link>
              </Button>
            </div>
          </div>
        </section>
      </Container>

      {/* Category shortcuts */}
      {categories.length > 0 && (
        <Container>
          <h2 className="mb-4 text-xl font-bold tracking-[-0.01em]">Shop by category</h2>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((c) => (
              <li key={c.id}>
                <TrackedLink
                  href={`/c/${c.slug}`}
                  event={{ name: "category_shortcut_clicked", category_slug: c.slug }}
                  className="flex h-full items-center justify-center rounded-xl border bg-card p-4 text-center text-sm font-medium transition-colors hover:border-brand hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {c.name}
                </TrackedLink>
              </li>
            ))}
          </ul>
        </Container>
      )}

      {/* New arrivals */}
      {newArrivals.items.length > 0 && (
        <Container>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-[-0.01em]">New arrivals</h2>
            <Link href="/products" className="text-sm font-medium text-brand-text hover:underline">
              View all
            </Link>
          </div>
          <CatalogProductGrid products={newArrivals.items} />
        </Container>
      )}
    </main>
  );
}
