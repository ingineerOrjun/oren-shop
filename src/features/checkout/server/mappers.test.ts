import { describe, expect, it } from "vitest";

import {
  type CheckoutCartItemRow,
  isPurchasable,
  ORDER_STATUS_FROM_PRISMA,
  paymentLabel,
  paymentMethodFromPrisma,
  toOrderLine,
} from "./mappers";

function row(overrides: Partial<CheckoutCartItemRow["variant"]> = {}): CheckoutCartItemRow {
  return {
    quantity: 3,
    variant: {
      id: "var_1",
      sku: "SKU-1",
      vendorId: "vendor_1",
      priceInPaisa: 250000,
      stockOnHand: 10,
      stockReserved: 0,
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
        images: [{ url: "/tee.jpg" }],
      },
      images: [],
      ...overrides,
    },
  };
}

describe("isPurchasable", () => {
  it("true for active, non-deleted", () => {
    expect(isPurchasable(row())).toBe(true);
  });
  it("false for deleted variant / archived product", () => {
    expect(isPurchasable(row({ deletedAt: new Date() }))).toBe(false);
    const archived = row();
    archived.variant.product.status = "ARCHIVED";
    expect(isPurchasable(archived)).toBe(false);
  });
});

describe("toOrderLine", () => {
  it("builds the display line and the immutable snapshot", () => {
    const { line, item } = toOrderLine(row());

    expect(line).toMatchObject({
      variantId: "var_1",
      slug: "cool-tee",
      title: "Cool Tee",
      variantLabel: "Black · M",
      imageUrl: "/tee.jpg",
      unitPricePaisa: 250000,
      quantity: 3,
    });

    expect(item).toEqual({
      vendorId: "vendor_1",
      productId: "prod_1",
      variantId: "var_1",
      titleSnapshot: "Cool Tee",
      variantSnapshot: "Color: Black / Size: M",
      skuSnapshot: "SKU-1",
      unitPriceInPaisa: 250000,
      quantity: 3,
      lineTotalInPaisa: 750000, // 250000 × 3
    });
  });

  it("prefers a variant image, else the product image", () => {
    const withVariantImg = row({ images: [{ url: "/variant.jpg" }] });
    expect(toOrderLine(withVariantImg).line.imageUrl).toBe("/variant.jpg");
  });

  it("omits variant label/snapshot when there are no options", () => {
    const noOpts = row({ optionValues: [] });
    const { line, item } = toOrderLine(noOpts);
    expect(line.variantLabel).toBeUndefined();
    expect(item.variantSnapshot).toBeNull();
  });
});

describe("enum maps", () => {
  it("maps Prisma order status to domain", () => {
    expect(ORDER_STATUS_FROM_PRISMA.PENDING).toBe("pending");
    expect(ORDER_STATUS_FROM_PRISMA.DELIVERED).toBe("delivered");
    expect(ORDER_STATUS_FROM_PRISMA.OUT_FOR_DELIVERY).toBe("out_for_delivery");
  });

  it("maps payment method + labels", () => {
    expect(paymentMethodFromPrisma("COD")).toBe("cod");
    expect(paymentMethodFromPrisma("KHALTI")).toBe("khalti");
    expect(paymentLabel("cod")).toBe("Cash on Delivery");
  });
});
