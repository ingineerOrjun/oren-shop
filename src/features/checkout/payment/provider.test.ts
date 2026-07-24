import { describe, expect, it } from "vitest";

import { PaymentUnavailableError } from "../lib/errors";
import { codProvider } from "./cod";
import { khaltiProvider } from "./khalti";
import { resolvePaymentProvider } from "./registry";

describe("codProvider", () => {
  it("is a usable, on-delivery method starting PENDING", () => {
    expect(codProvider.id).toBe("cod");
    expect(codProvider.prismaMethod).toBe("COD");
    expect(codProvider.settlement).toBe("on_delivery");
    expect(codProvider.initialStatus).toBe("PENDING");
    expect(() => codProvider.assertUsable()).not.toThrow();
  });
});

describe("khaltiProvider", () => {
  it("is a usable gateway method starting PENDING (M2-B4)", () => {
    expect(khaltiProvider.prismaMethod).toBe("KHALTI");
    expect(khaltiProvider.settlement).toBe("gateway");
    expect(khaltiProvider.initialStatus).toBe("PENDING");
    expect(() => khaltiProvider.assertUsable()).not.toThrow();
  });
});

describe("resolvePaymentProvider", () => {
  it("resolves known methods", () => {
    expect(resolvePaymentProvider("cod")).toBe(codProvider);
    expect(resolvePaymentProvider("khalti")).toBe(khaltiProvider);
  });

  it("throws PaymentUnavailableError for an unwired method", () => {
    expect(() => resolvePaymentProvider("esewa")).toThrow(PaymentUnavailableError);
  });
});
