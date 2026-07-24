/**
 * Checkout request validation (zod) — the trust boundary.
 *
 * Only the address, the chosen payment method, and an idempotency key cross the
 * wire; prices, shipping, and totals are always computed server-side, so there's
 * nothing financial to validate here — only the shipping details and method.
 */

import { z } from "zod";

import { isValidNepaliPhone } from "../domain/address";
import { isNepalProvince } from "../domain/nepal";

const trimmed = (max: number) => z.string().trim().min(1).max(max);

export const shippingAddressSchema = z.object({
  fullName: trimmed(120),
  email: z.string().trim().min(1, "Email is required").max(160).email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(1, "Phone is required")
    .refine(isValidNepaliPhone, "Enter a valid Nepali mobile number (e.g. 98XXXXXXXX)"),
  province: z.string().trim().refine(isNepalProvince, "Select a province"),
  district: trimmed(80),
  municipality: trimmed(120),
  ward: z.string().trim().max(20).optional().or(z.literal("")),
  street: z.string().trim().max(200).optional().or(z.literal("")),
  landmark: z.string().trim().max(200).optional().or(z.literal("")),
});

export const checkoutRequestSchema = z.object({
  address: shippingAddressSchema,
  paymentMethod: z.enum(["cod", "khalti", "esewa"]),
  idempotencyKey: z
    .string()
    .trim()
    .min(8)
    .max(100)
    .regex(/^[a-zA-Z0-9_-]+$/, "Invalid idempotency key"),
});

export type CheckoutRequestInput = z.infer<typeof checkoutRequestSchema>;
export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
