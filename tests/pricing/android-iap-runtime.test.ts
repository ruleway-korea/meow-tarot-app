import { describe, expect, it } from "vitest";

describe("android iap runtime", () => {
  it("normalizes a purchase into backend verification payload shape", async () => {
    const { normalizeAndroidPurchaseForVerification } = await import("../../src/services/purchases/android-iap");

    const payload = normalizeAndroidPurchaseForVerification({
      productId: "10usd",
      purchaseToken: "token-123",
      packageName: "com.meowtarot.app",
      orderId: "order-123",
      transactionId: "txn-123",
      purchaseTime: Date.UTC(2026, 3, 14, 0, 0, 0),
      acknowledged: true,
    });

    expect(payload.platform).toBe("android");
    expect(payload.packageId).toBe("com.meowtarot.app");
    expect(payload.productId).toBe("10usd");
    expect(payload.credits).toBe(11000);
    expect(payload.acknowledged).toBe(true);
    expect(payload.purchasedAt).toBe("2026-04-14T00:00:00.000Z");
  });
});
