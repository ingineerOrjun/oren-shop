import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";

import { Container } from "@/components/ui/container";
import { AdminLoginForm } from "@/features/admin/components/admin-login-form";
import { isAdmin } from "@/features/admin/server/auth";

/** `/admin/login` — admin sign-in (shared-secret foundation). Never indexed. */
export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

// Reads the session cookie to redirect an already-signed-in admin.
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin/orders");

  return (
    <Container asChild className="py-16">
      <main>
        <div className="mx-auto flex max-w-sm flex-col gap-6">
          <div>
            <h1 className="text-2xl font-bold tracking-[-0.01em]">Admin</h1>
            <p className="mt-1 text-sm text-muted-foreground">Sign in to manage orders.</p>
          </div>
          <AdminLoginForm />
        </div>
      </main>
    </Container>
  );
}
