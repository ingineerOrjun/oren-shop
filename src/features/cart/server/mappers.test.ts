import { describe, expect, it } from "vitest";

import { buildVariantLabel, type CartItemRow, isLinePurchasable, toCartLine } from "./mappers";

function row(overrides: Partial<CartItemRow> = {}): CartItemRow {
  return {
    id: "ci_1",
    quantity: 2,
    variant: {
      id: "var_1",
      priceInPaisa: 349900,
      stockOnHand: 10,
      stockReserved: 3,
      deletedAt: null,
      optionValues: [
        { optionValue: { value: "Black", option: { name: "Color", position: 0 } } },
        { optionValue: { value: "M", option: { name: "Size", position: 1 } } },
      ],
      product: {
        id: "prod_1",
        slug: "cool-tee",
        title: "Cool Tee",
        status: "ACTIVE",
        deletedAt: null,
        images: [{ url: "/product.jpg", alt: "Cool Tee" }],
      },
      images: [],
      ...overrides.variant,
    },
    ...overrides,
  };
}

describe("buildVariantLabel", () => {
  it("joins option values in option-position order", () => {
    expect(buildVariantLabel(row().variant.optionValues)).toBe("Black · M");
  });

  it("returns undefined when there are no options", () => {
    expect(buildVariantLabel([])).toBeUndefined();
  });

  it("sorts by option position, not input order", () => {
    const reversed = [
      { optionValue: { value: "M", option: { name: "Size", position: 1 } } },
      { optionValue: { value: "Black", option: { name: "Color", position: 0 } } },
    ];
    expect(buildVariantLabel(reversed)).toBe("Black · M");
  });
});

describe("isLinePurchasable", () => {
  it("is true for an active, non-deleted variant + product", () => {
    expect(isLinePurchasable(row())).toBe(true);
  });

  it("is false for a soft-deleted variant", () => {
    expect(isLinePurchasable(row({ variant: { ...row().variant, deletedAt: new Date() } }))).toBe(false);
  });

  it("is false when the product is archived", () => {
    const r = row();
    r.variant.product.status = "ARCHIVED";
    expect(isLinePurchasable(r)).toBe(false);
  });

  it("is false when the product is soft-deleted", () => {
    const r = row();
    r.variant.product.deletedAt = new Date();
    expect(isLinePurchasable(r)).toBe(false);
  });
});

describe("toCartLine", () => {
  it("maps a row to the domain line with live price and stock cap", () => {
    const line = toCartLine(row());
    expect(line).toMatchObject({
      id: "ci_1",
      productId: "prod_1",
      variantId: "var_1",
      slug: "cool-tee",
      title: "Cool Tee",
      variantLabel: "Black · M",
      unitPricePaisa: 349900,
      quantity: 2,
      maxQuantity: 7, // 10 on hand − 3 reserved
    });
  });

  it("prefers a variant-specific image over the product image", () => {
    const r = row();
    r.variant.images = [{ url: "/variant.jpg" }];
    expect(toCartLine(r).imageUrl).toBe("/variant.jpg");
  });

  it("falls back to the product image, then a placeholder", () => {
    expect(toCartLine(row()).imageUrl).toBe("/product.jpg");
    const r = row();
    r.variant.product.images = [];
    expect(toCartLine(r).imageUrl).toBe("/placeholder-product.svg");
  });
});
