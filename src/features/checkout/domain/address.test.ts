import { describe, expect, it } from "vitest";

import { formatShippingAddress, isValidNepaliPhone, normalizeNepaliPhone, type ShippingAddress } from "./address";

describe("normalizeNepaliPhone", () => {
  it("accepts 10-digit mobiles starting 96/97/98", () => {
    expect(normalizeNepaliPhone("9812345678")).toBe("9812345678");
    expect(normalizeNepaliPhone("9712345678")).toBe("9712345678");
    expect(normalizeNepaliPhone("9612345678")).toBe("9612345678");
  });

  it("strips country code, spaces, and dashes", () => {
    expect(normalizeNepaliPhone("+977 98-1234-5678")).toBe("9812345678");
    expect(normalizeNepaliPhone("97798 1234 5678".replace(" ", ""))).toBe("9812345678");
  });

  it("rejects invalid numbers", () => {
    expect(normalizeNepaliPhone("12345")).toBeNull();
    expect(normalizeNepaliPhone("9512345678")).toBeNull(); // 95 not a mobile prefix
    expect(normalizeNepaliPhone("981234567")).toBeNull(); // 9 digits
    expect(normalizeNepaliPhone("98123456789")).toBeNull(); // 11 digits
    expect(normalizeNepaliPhone("98abcd5678")).toBeNull();
  });

  it("isValidNepaliPhone mirrors normalize", () => {
    expect(isValidNepaliPhone("9812345678")).toBe(true);
    expect(isValidNepaliPhone("nope")).toBe(false);
  });
});

describe("formatShippingAddress", () => {
  it("joins present parts, omitting empties", () => {
    const address: ShippingAddress = {
      fullName: "Aarav Sharma",
      email: "aarav@example.com",
      phone: "9812345678",
      province: "Bagmati",
      district: "Kathmandu",
      municipality: "Kathmandu",
      ward: "10",
      street: "Baneshwor",
    };
    expect(formatShippingAddress(address)).toBe("Baneshwor, Ward 10, Kathmandu, Kathmandu, Bagmati");
  });

  it("omits ward/street when absent", () => {
    const address: ShippingAddress = {
      fullName: "X",
      email: "x@example.com",
      phone: "9812345678",
      province: "Gandaki",
      district: "Kaski",
      municipality: "Pokhara",
    };
    expect(formatShippingAddress(address)).toBe("Pokhara, Kaski, Gandaki");
  });
});
