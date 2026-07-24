import { describe, expect, it } from "vitest";

import { completeMockPayment, mockKhaltiGateway } from "./mock-gateway";

describe("mockKhaltiGateway", () => {
  it("initiates a pending session and looks it up", async () => {
    const { pidx, paymentUrl } = await mockKhaltiGateway.initiate({
      amountPaisa: 260000,
      purchaseOrderId: "o1",
      purchaseOrderName: "ORN-1",
      returnUrl: "http://x/cb",
      websiteUrl: "http://x",
    });
    expect(paymentUrl).toContain(pidx);
    const look = await mockKhaltiGateway.lookup(pidx);
    expect(look.status).toBe("Pending");
    expect(look.totalAmountPaisa).toBe(260000);
  });

  it("resolves to Completed with a transaction id on success", async () => {
    const { pidx } = await mockKhaltiGateway.initiate({
      amountPaisa: 100,
      purchaseOrderId: "o2",
      purchaseOrderName: "ORN-2",
      returnUrl: "u",
      websiteUrl: "u",
    });
    expect(completeMockPayment(pidx, "success")).toBe(true);
    const look = await mockKhaltiGateway.lookup(pidx);
    expect(look.status).toBe("Completed");
    expect(look.transactionId).toBeTruthy();
  });

  it("resolves to User canceled on cancel", async () => {
    const { pidx } = await mockKhaltiGateway.initiate({
      amountPaisa: 100,
      purchaseOrderId: "o3",
      purchaseOrderName: "ORN-3",
      returnUrl: "u",
      websiteUrl: "u",
    });
    completeMockPayment(pidx, "cancel");
    expect((await mockKhaltiGateway.lookup(pidx)).status).toBe("User canceled");
  });

  it("reports Failed for an unknown pidx and false for completing it", async () => {
    expect(completeMockPayment("nope", "success")).toBe(false);
    expect((await mockKhaltiGateway.lookup("nope")).status).toBe("Failed");
  });
});
