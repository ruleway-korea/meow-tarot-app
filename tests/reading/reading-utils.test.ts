import { describe, expect, it, vi } from "vitest";

vi.mock("../../src/lib/i18n/runtime", () => ({
  getCurrentLocale: () => "en",
  t: (key: string, fallback?: string) => fallback ?? key,
}));

vi.mock("../../src/features/reading/generated-card-image-map", () => ({
  bundledCardImages: {
    "/images/cards/cups_01.webp": "cups-01",
  },
}));

describe("reading utils", () => {
  it("uses 12 cards for yearly readings and month labels", async () => {
    const { getSelectionCount, getPositionLabel } = await import("../../src/features/reading/reading-utils");

    expect(getSelectionCount("yearly")).toBe(12);
    expect(getPositionLabel("yearly", 0)).toBe("Jan");
    expect(getPositionLabel("yearly", 11)).toBe("Dec");
  });

  it("resolves bundled card images for native-safe loading", async () => {
    const { getCardImageSource, hasBundledCardImage } = await import("../../src/features/reading/card-assets");

    expect(getCardImageSource("/images/cards/cups_01.webp")).toBe("cups-01");
    expect(hasBundledCardImage("/images/cards/cups_01.webp")).toBe(true);
    expect(hasBundledCardImage("/images/cards/does-not-exist.webp")).toBe(false);
  });
});
