import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductGallery } from "@/components/ecommerce/product-gallery";
import { Rating } from "@/components/ecommerce/rating";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Container } from "@/components/ui/container";
import { CatalogProductGrid } from "@/features/catalog/components/catalog-product-grid";
import { ProductBuyBox } from "@/features/catalog/components/product-buy-box";
import { RecentlyViewed } from "@/features/catalog/components/recently-viewed";
import { categoryRepository, productRepository, type ProductListItem } from "@/features/catalog";
import { TrackedGrid, TrackEvent } from "@/features/analytics";
import {
  breadcrumbListLd,
  generateProductMetadata,
  JsonLd,
  productLd,
  SITE_URL,
} from "@/features/seo";

const SITE = SITE_URL;

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await productRepository.getBySlug(slug);
  if (!product) return { title: "Product not found", robots: { index: false, follow: false } };
  return generateProductMetadata(product);
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await productRepository.getBySlug(slug);
  if (!product) notFound();

  const [category, related] = await Promise.all([
    product.category ? categoryRepository.resolve(product.category.slug) : Promise.resolve(null),
    product.category
      ? productRepository.listRelated(product.category.id, product.id, 5)
      : Promise.resolve([]),
  ]);

  const trail = [{ name: "Home", slug: "" }, ...(category?.ancestry ?? [])];
  const breadcrumbItems: { label: string; href?: string }[] = [
    ...trail.map((t, i) => ({
      label: t.name,
      href: i === 0 ? "/" : `/c/${category!.ancestry.slice(0, i).map((x) => x.slug).join("/")}`,
    })),
    { label: product.title },
  ];

  const currentItem: ProductListItem = {
    id: product.id,
    slug: product.slug,
    title: product.title,
    imageUrl: product.images[0]?.url ?? "/placeholder-product.svg",
    imageAlt: product.images[0]?.alt ?? product.title,
    priceInPaisa: product.priceInPaisa,
    compareAtPaisa: product.compareAtPaisa,
    brandName: product.brand?.name,
    categorySlug: product.category?.slug,
    inStock: product.inStock,
  };

  return (
    <main className="pb-24 pt-6 lg:pb-12">
      <JsonLd
        data={[
          productLd(product, `${SITE}/p/${product.slug}`),
          breadcrumbListLd(breadcrumbItems.map((c) => ({ name: c.label, url: `${SITE}${c.href ?? ""}` }))),
        ]}
      />
      <TrackEvent
        event={{
          name: "product_viewed",
          product_id: product.id,
          slug: product.slug,
          price_paisa: product.priceInPaisa,
          in_stock: product.inStock,
          category_slug: product.category?.slug,
          brand_slug: product.brand?.slug,
        }}
      />
      <Container>
        <Breadcrumb items={breadcrumbItems} />

        {/* Identity → Images → Buy box */}
        <div className="mt-4 grid gap-8 lg:grid-cols-2">
          <ProductGallery
            images={product.images.length ? product.images : [{ url: currentItem.imageUrl, alt: product.title }]}
            priority
          />

          <div className="flex flex-col gap-4">
            <div>
              {product.brand && (
                <p className="text-sm font-medium text-brand-text">{product.brand.name}</p>
              )}
              <h1 className="mt-1 text-2xl font-bold tracking-[-0.01em] md:text-3xl">
                {product.title}
              </h1>
              {typeof product.rating === "number" ? (
                <div className="mt-2">
                  <Rating value={product.rating} count={product.reviewCount} showValue />
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">No reviews yet</p>
              )}
            </div>

            <ProductBuyBox product={product} />
          </div>
        </div>

        {/* Description & details */}
        <div className="mt-12 max-w-3xl">
          {product.description && (
            <section>
              <h2 className="mb-3 text-xl font-bold tracking-[-0.01em]">Description</h2>
              <p className="text-muted-foreground">{product.description}</p>
            </section>
          )}

          <details className="mt-4 rounded-[10px] border p-4" open>
            <summary className="cursor-pointer text-sm font-semibold">Delivery & payment</summary>
            <p className="mt-2 text-sm text-muted-foreground">
              Cash on delivery available nationwide. Pay online with Khalti. Delivery in 2–4 days in
              the Kathmandu Valley and 3–7 days elsewhere.
            </p>
          </details>
        </div>

        {/* Reviews (write-a-review lands in M5) */}
        <section className="mt-12 max-w-3xl" aria-labelledby="reviews-heading">
          <h2 id="reviews-heading" className="mb-3 text-xl font-bold tracking-[-0.01em]">
            Reviews
          </h2>
          <p className="text-sm text-muted-foreground">
            No reviews yet. Verified-purchase reviews arrive with accounts.
          </p>
        </section>

        {/* Related + recently viewed */}
        {related.length > 0 && (
          <section className="mt-12" aria-labelledby="related-heading">
            <h2 id="related-heading" className="mb-4 text-xl font-bold tracking-[-0.01em]">
              You might also like
            </h2>
            <TrackedGrid event={{ name: "related_product_clicked" }}>
              <CatalogProductGrid products={related} />
            </TrackedGrid>
          </section>
        )}

        <div className="mt-12">
          <RecentlyViewed current={currentItem} />
        </div>
      </Container>
    </main>
  );
}
