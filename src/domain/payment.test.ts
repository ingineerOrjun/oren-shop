import { describe, expect, it } from "vitest";

import { paymentLabel, paymentMethodFromPrisma, PAYMENT_METHODS } from "./payment";

describe("payment domain helpers", () => {
  it("maps Prisma payment methods to domain ids", () => {
    expect(paymentMethodFromPrisma("COD")).toBe("cod");
    expect(paymentMethodFromPrisma("KHALTI")).toBe("khalti");
    expect(paymentMethodFromPrisma("ESEWA")).toBe("esewa");
  });

  it("defaults unknown methods to COD (safe)", () => {
    expect(paymentMethodFromPrisma("PAYPAL")).toBe("cod");
    expect(paymentMethodFromPrisma("")).toBe("cod");
  });

  it("labels come from the single PAYMENT_METHODS source", () => {
    expect(paymentLabel("cod")).toBe("Cash on Delivery");
    expect(paymentLabel("khalti")).toBe(PAYMENT_METHODS.find((m) => m.id === "khalti")?.label);
  });
});
