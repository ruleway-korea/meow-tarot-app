import { describe, expect, it } from "vitest";

describe("product mapper", () => {
  it("maps a store product into the app credit package shape", async () => {
    const { mapStoreProductToCreditPackage } = await import("../../src/services/purchases/product-mapper");

    const mapped = mapStoreProductToCreditPackage({
      productId: "5usd",
      title: "5000 Credits",
      description: "Best value package",
      price: "$5.00",
      priceAmountMicros: 5000000,
      currencyCode: "USD",
    });

    expect(mapped.packageId).toBe("5usd");
    expect(mapped.label).toBeUndefined();
    expect(mapped.popular).toBe(true);
    expect(mapped.displayPrice).toBe("$5.00");
  });
});
