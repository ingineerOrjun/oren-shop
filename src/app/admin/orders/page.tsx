import type { Metadata } from "next";
import Link from "next/link";
import * as React from "react";

import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ORDER_STATUS_META, type OrderStatus } from "@/domain/order";
import { requireAdminPage } from "@/features/admin/server/auth";
import { listOrdersForAdmin } from "@/features/orders";
import { AdminOrderTable } from "@/features/orders/components/admin-order-table";
import { AdminLogout } from "@/features/admin/components/admin-logout";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Orders · Admin",
  robots: { index: false, follow: false },
};

// Auth-gated + per-request data — never statically cached.
export const dynamic = "force-dynamic";

const STATUS_OPTIONS = Object.entries(ORDER_STATUS_META) as [OrderStatus, { label: string }][];

/** `/admin/orders` — admin order management (search, status filter, pagination). */
export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  await requireAdminPage();

  const sp = await searchParams;
  const search = sp.search?.trim() || undefined;
  const status = (STATUS_OPTIONS.find(([s]) => s === sp.status)?.[0]) as OrderStatus | undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  const { items, total, perPage } = await listOrdersForAdmin({ search, status, page });
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  const withPage = (p: number) => {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (status) q.set("status", status);
    q.set("page", String(p));
    return `/admin/orders?${q.toString()}`;
  };

  return (
    <Container asChild className="py-8 md:py-10">
      <main>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-[-0.01em] md:text-3xl">Orders</h1>
          <AdminLogout />
        </div>

        {/* Search + status filter — a plain GET form (works without JS). */}
        <form method="get" className="mb-6 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="search" className="text-sm font-medium">Search</label>
            <input
              id="search"
              name="search"
              defaultValue={search ?? ""}
              placeholder="Order number, name, phone"
              className="h-10 w-64 rounded-[10px] border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="status" className="text-sm font-medium">Status</label>
            <select
              id="status"
              name="status"
              defaultValue={status ?? ""}
              className="h-10 rounded-[10px] border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map(([value, meta]) => (
                <option key={value} value={value}>{meta.label}</option>
              ))}
            </select>
          </div>
          <button type="submit" className={cn(buttonVariants({ variant: "secondary" }))}>
            Filter
          </button>
          {(search || status) && (
            <Link href="/admin/orders" className={cn(buttonVariants({ variant: "ghost" }))}>
              Clear
            </Link>
          )}
        </form>

        <p className="mb-3 text-sm text-muted-foreground">
          {total} {total === 1 ? "order" : "orders"}
        </p>

        <AdminOrderTable orders={items} />

        {totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-6 flex items-center justify-between">
            {page > 1 ? (
              <Link href={withPage(page - 1)} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>Previous</Link>
            ) : (
              <span />
            )}
            <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
            {page < totalPages ? (
              <Link href={withPage(page + 1)} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>Next</Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </main>
    </Container>
  );
}
