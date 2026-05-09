import { describe, expect, it } from "vitest";

import tarotData from "../../src/data/tarot-data.json";
import tarotDataFull from "../../src/data/tarot-data-full.json";

function expectCardsHaveRequiredShape(cards: unknown[]) {
  for (const card of cards as Array<Record<string, unknown>>) {
    expect(typeof card.id).toBe("string");
    expect(typeof card.name).toBe("string");
    expect(typeof card.category).toBe("string");
    expect(typeof card.number).toBe("number");
    expect(typeof card.image).toBe("string");
    expect(card.upright).toEqual(
      expect.objectContaining({
        keywords: expect.any(Array),
        meaning: expect.any(String),
      }),
    );
    expect(card.reversed).toEqual(
      expect.objectContaining({
        keywords: expect.any(Array),
        meaning: expect.any(String),
      }),
    );
  }
}

describe("tarot data imports", () => {
  it("loads both tarot datasets as non-empty arrays", () => {
    expect(Array.isArray(tarotData)).toBe(true);
    expect(tarotData.length).toBeGreaterThan(0);

    expect(Array.isArray(tarotDataFull)).toBe(true);
    expect(tarotDataFull.length).toBeGreaterThan(0);
  });

  it("keeps the compact tarot dataset and full tarot dataset structurally valid", () => {
    expectCardsHaveRequiredShape(tarotData);

    for (const card of tarotDataFull as Array<Record<string, unknown>>) {
      expect(typeof card.number).toBe("number");
      expect(typeof card.category).toBe("string");
      expect(typeof card.name_en).toBe("string");
      expect(typeof card.image_url).toBe("string");
      expect(typeof card.upright_meaning_en).toBe("string");
      expect(Array.isArray(card.upright_keywords_en)).toBe(true);
      expect(typeof card.reversed_meaning_en).toBe("string");
      expect(Array.isArray(card.reversed_keywords_en)).toBe(true);
    }
  });

  it("keeps the Seven of Cups asset aligned with its card number", () => {
    const sevenOfCups = (tarotDataFull as Array<Record<string, unknown>>).find(
      (card) => card.name_en === "Seven of Cups",
    );

    expect(sevenOfCups).toBeDefined();
    expect(sevenOfCups).toMatchObject({
      number: 7,
      image_url: "/images/cards/cups_07.webp",
    });
  });

  it("keeps every Cups card image aligned with its number", () => {
    const cupsCards = (tarotDataFull as Array<Record<string, unknown>>).filter(
      (card) => card.category === "Cups",
    );

    expect(cupsCards.length).toBeGreaterThan(0);

    for (const card of cupsCards) {
      const number = card.number as number;
      const expectedPath = `/images/cards/cups_${String(number).padStart(2, "0")}.webp`;
      expect(card.image_url).toBe(expectedPath);
    }
  });
});
