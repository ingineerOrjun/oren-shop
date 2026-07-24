"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { normalizeNepaliPhone, type ShippingAddress } from "../domain/address";
import { NEPAL_PROVINCES } from "../domain/nepal";
import { shippingAddressSchema } from "../validation/schemas";

type FieldName = keyof ShippingAddress;
type FormState = Record<FieldName, string>;

const EMPTY: FormState = {
  fullName: "",
  email: "",
  phone: "",
  province: "",
  district: "",
  municipality: "",
  ward: "",
  street: "",
  landmark: "",
};

/**
 * AddressForm — Nepal-first shipping address capture.
 *
 * Controlled fields validated with the same zod schema the server uses (single
 * source of truth), so client and server agree on what's valid. Errors are
 * announced via the accessible <Field> wiring. On success it emits a normalized
 * {@link ShippingAddress} (phone canonicalized, empty optionals dropped).
 */
export function AddressForm({
  defaultValue,
  submitLabel = "Continue to delivery",
  onComplete,
}: {
  defaultValue?: ShippingAddress;
  submitLabel?: string;
  onComplete: (address: ShippingAddress) => void;
}) {
  const [values, setValues] = React.useState<FormState>(() => ({
    ...EMPTY,
    ...(defaultValue
      ? {
          fullName: defaultValue.fullName,
          email: defaultValue.email,
          phone: defaultValue.phone,
          province: defaultValue.province,
          district: defaultValue.district,
          municipality: defaultValue.municipality,
          ward: defaultValue.ward ?? "",
          street: defaultValue.street ?? "",
          landmark: defaultValue.landmark ?? "",
        }
      : {}),
  }));
  const [errors, setErrors] = React.useState<Partial<Record<FieldName, string>>>({});

  const provinceId = React.useId();
  const provinceErrorId = `${provinceId}-error`;

  const set = (name: FieldName, value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = shippingAddressSchema.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<FieldName, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as FieldName;
        if (key && !next[key]) next[key] = issue.message;
      }
      setErrors(next);
      return;
    }
    const d = parsed.data;
    onComplete({
      fullName: d.fullName,
      email: d.email,
      phone: normalizeNepaliPhone(d.phone) ?? d.phone,
      province: d.province,
      district: d.district,
      municipality: d.municipality,
      ward: d.ward || undefined,
      street: d.street || undefined,
      landmark: d.landmark || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <Field label="Full name" error={errors.fullName} required>
        <Input value={values.fullName} onChange={(e) => set("fullName", e.target.value)} autoComplete="name" />
      </Field>

      <Field label="Email" description="Your order confirmation + updates are sent here." error={errors.email} required>
        <Input
          type="email"
          inputMode="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          autoComplete="email"
        />
      </Field>

      <Field label="Phone" description="Nepali mobile — couriers call before COD delivery." error={errors.phone} required>
        <Input
          type="tel"
          inputMode="numeric"
          placeholder="98XXXXXXXX"
          value={values.phone}
          onChange={(e) => set("phone", e.target.value)}
          autoComplete="tel"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={provinceId} required>
            Province
          </Label>
          <Select value={values.province || undefined} onValueChange={(v) => set("province", v)}>
            <SelectTrigger
              id={provinceId}
              aria-invalid={errors.province ? true : undefined}
              aria-describedby={errors.province ? provinceErrorId : undefined}
            >
              <SelectValue placeholder="Select province" />
            </SelectTrigger>
            <SelectContent>
              {NEPAL_PROVINCES.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.province && (
            <p id={provinceErrorId} role="alert" className="text-sm font-medium text-destructive">
              {errors.province}
            </p>
          )}
        </div>

        <Field label="District" error={errors.district} required>
          <Input value={values.district} onChange={(e) => set("district", e.target.value)} autoComplete="address-level1" />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Municipality / City" error={errors.municipality} required>
          <Input
            value={values.municipality}
            onChange={(e) => set("municipality", e.target.value)}
            autoComplete="address-level2"
          />
        </Field>

        <Field label="Ward" error={errors.ward}>
          <Input value={values.ward} onChange={(e) => set("ward", e.target.value)} inputMode="numeric" />
        </Field>
      </div>

      <Field label="Street / Tole" error={errors.street}>
        <Input value={values.street} onChange={(e) => set("street", e.target.value)} autoComplete="address-line1" />
      </Field>

      <Field label="Landmark" description="A nearby landmark helps the courier find you." error={errors.landmark}>
        <Input value={values.landmark} onChange={(e) => set("landmark", e.target.value)} />
      </Field>

      <Button type="submit" size="lg" className="mt-1 w-full sm:w-auto sm:self-end">
        {submitLabel}
      </Button>
    </form>
  );
}
