import { describe, expect, it } from "vitest";

import { checkoutRequestSchema, shippingAddressSchema } from "./schemas";

const validAddress = {
  fullName: "Aarav Sharma",
  email: "aarav@example.com",
  phone: "9812345678",
  province: "Bagmati",
  district: "Kathmandu",
  municipality: "Kathmandu",
  ward: "10",
  street: "Baneshwor",
  landmark: "Near City Hall",
};

describe("shippingAddressSchema", () => {
  it("accepts a complete valid address", () => {
    expect(shippingAddressSchema.safeParse(validAddress).success).toBe(true);
  });

  it("accepts omitted optional fields", () => {
    const { ward, street, landmark, ...required } = validAddress;
    void ward;
    void street;
    void landmark;
    expect(shippingAddressSchema.safeParse(required).success).toBe(true);
  });

  it("rejects an invalid Nepali phone", () => {
    const r = shippingAddressSchema.safeParse({ ...validAddress, phone: "12345" });
    expect(r.success).toBe(false);
  });

  it("rejects a province outside the 7 provinces", () => {
    const r = shippingAddressSchema.safeParse({ ...validAddress, province: "Atlantis" });
    expect(r.success).toBe(false);
  });

  it("rejects missing required fields", () => {
    const r = shippingAddressSchema.safeParse({ ...validAddress, municipality: "" });
    expect(r.success).toBe(false);
  });
});

describe("checkoutRequestSchema", () => {
  it("accepts a valid checkout request", () => {
    const r = checkoutRequestSchema.safeParse({
      address: validAddress,
      paymentMethod: "cod",
      idempotencyKey: "a1b2c3d4e5f6",
    });
    expect(r.success).toBe(true);
  });

  it("rejects an unknown payment method", () => {
    const r = checkoutRequestSchema.safeParse({
      address: validAddress,
      paymentMethod: "bitcoin",
      idempotencyKey: "a1b2c3d4e5f6",
    });
    expect(r.success).toBe(false);
  });

  it("rejects a too-short or malformed idempotency key", () => {
    expect(
      checkoutRequestSchema.safeParse({ address: validAddress, paymentMethod: "cod", idempotencyKey: "short" }).success,
    ).toBe(false);
    expect(
      checkoutRequestSchema.safeParse({ address: validAddress, paymentMethod: "cod", idempotencyKey: "bad key!!" })
        .success,
    ).toBe(false);
  });
});
