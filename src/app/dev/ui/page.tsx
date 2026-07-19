import { ShoppingCart } from "lucide-react";

import { CheckoutDemo } from "@/components/dev/checkout-demo";
import { EcommerceDemo } from "@/components/dev/ecommerce-demo";
import { ProfileDemo } from "@/components/dev/profile-demo";
import { FeedbackDemo } from "@/components/dev/feedback-demo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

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

export const metadata = {
  title: "UI reference",
  robots: { index: false, follow: false },
};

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

      {/* Forms */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground">
          Form controls
        </h2>
        <div className="grid max-w-2xl gap-6">
          <Field label="Full name" description="As it should appear on delivery.">
            <Input placeholder="Aarav Sharma" />
          </Field>

          <Field label="Email" error="Please enter a valid email address." required>
            <Input type="email" defaultValue="not-an-email" />
          </Field>

          <Field label="District">
            <Select>
              <SelectTrigger>
                <SelectValue placeholder="Select district" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ktm">Kathmandu</SelectItem>
                <SelectItem value="pkr">Pokhara</SelectItem>
                <SelectItem value="btl">Butwal</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field label="Delivery notes">
            <Textarea placeholder="Landmark, gate colour, etc." />
          </Field>

          <fieldset className="grid gap-2">
            <legend className="mb-1 text-sm font-medium">Payment method</legend>
            <RadioGroup defaultValue="cod" aria-label="Payment method">
              <div className="flex items-center gap-2">
                <RadioGroupItem id="pm-cod" value="cod" />
                <Label htmlFor="pm-cod">Cash on delivery</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem id="pm-khalti" value="khalti" />
                <Label htmlFor="pm-khalti">Khalti</Label>
              </div>
            </RadioGroup>
          </fieldset>

          <div className="flex items-center gap-2">
            <Checkbox id="terms" defaultChecked />
            <Label htmlFor="terms">I agree to the terms</Label>
          </div>

          <div className="flex items-center gap-3">
            <Switch id="promos" />
            <Label htmlFor="promos">Send me promotions</Label>
          </div>
        </div>
      </section>

      {/* Ecommerce */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground">
          Ecommerce
        </h2>
        <EcommerceDemo />
      </section>

      {/* Checkout */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground">
          Checkout
        </h2>
        <CheckoutDemo />
      </section>

      {/* Profile */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground">
          Profile
        </h2>
        <ProfileDemo />
      </section>

      {/* Feedback */}
      <section className="mt-12">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground">
          Feedback
        </h2>
        <FeedbackDemo />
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
