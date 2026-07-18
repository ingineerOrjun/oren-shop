import { ShoppingCart } from "lucide-react";

import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";

const swatches = [
  { name: "background", cls: "bg-background border" },
  { name: "foreground", cls: "bg-foreground" },
  { name: "primary (CTA)", cls: "bg-primary" },
  { name: "brand", cls: "bg-brand" },
  { name: "muted", cls: "bg-muted border" },
  { name: "accent", cls: "bg-accent border" },
  { name: "destructive", cls: "bg-destructive" },
  { name: "success", cls: "bg-success" },
  { name: "warning", cls: "bg-warning" },
  { name: "info", cls: "bg-info" },
  { name: "border", cls: "bg-border" },
];

export default function StyleReference() {
  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 py-10 md:px-8">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.04em] text-brand-text">
            Oren Shop
          </p>
          <h1 className="text-3xl font-bold tracking-[-0.01em] md:text-4xl">
            Design System
          </h1>
        </div>
      </header>

      <div className="mt-6">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: "Design System", href: "/" },
            { label: "Components" },
          ]}
        />
      </div>

      {/* Typography */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground">
          Typography
        </h2>
        <div className="space-y-2">
          <p className="text-[56px] font-bold leading-[1.1] tracking-[-0.02em]">
            Display
          </p>
          <p className="text-4xl font-bold tracking-[-0.01em]">Heading 1</p>
          <p className="text-2xl font-bold tracking-[-0.01em]">Heading 2</p>
          <p className="text-xl font-semibold">Heading 3</p>
          <p className="text-base">
            Body — quiet premium minimalism, mobile-first and accessible.
          </p>
          <p className="text-sm text-muted-foreground">
            Small / secondary text in muted foreground.
          </p>
          <p className="text-2xl font-bold tabular-nums">Rs 1,299</p>
        </div>
      </section>

      {/* Buttons */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground">
          Buttons
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <ShoppingCart /> Add to cart
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button variant="link">Link</Button>
          <Button loading>Loading</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      {/* Color */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground">
          Color tokens
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {swatches.map((s) => (
            <div key={s.name} className="space-y-1.5">
              <div className={`h-16 rounded-lg ${s.cls}`} />
              <p className="text-xs text-muted-foreground">{s.name}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
