import { describe, expect, it } from "vitest";

import { formatAddress } from "./address";

describe("formatAddress", () => {
  it("joins present parts, omitting empties", () => {
    expect(
      formatAddress({
        fullName: "Aarav Sharma",
        phone: "98xxxxxxxx",
        area: "Baneshwor",
        city: "Kathmandu",
        district: "Kathmandu",
        province: "Bagmati",
      }),
    ).toBe("Baneshwor, Kathmandu, Kathmandu, Bagmati");
  });

  it("skips missing optional parts", () => {
    expect(
      formatAddress({ fullName: "X", phone: "1", city: "Pokhara", district: "Kaski" }),
    ).toBe("Pokhara, Kaski");
  });
});
