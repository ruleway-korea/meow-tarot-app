import { describe, expect, it } from "vitest";

describe("reading store", () => {
  it("updates and deduplicates selected card ids", async () => {
    const { useReadingStore } = await import("../../src/stores/reading-store");

    useReadingStore.getState().resetReading();
    useReadingStore.getState().setReadingMode("theme");
    useReadingStore.getState().setSpread("yearly");
    useReadingStore.getState().setSelectedCardIds(["major_00", "cups_01", "cups_01", "cups_02"]);

    expect(useReadingStore.getState().readingMode).toBe("theme");
    expect(useReadingStore.getState().spread).toBe("yearly");
    expect(useReadingStore.getState().selectedCardIds).toEqual(["major_00", "cups_01", "cups_02"]);
  });

  it("resets the flow back to its initial state", async () => {
    const { useReadingStore } = await import("../../src/stores/reading-store");

    useReadingStore.getState().setReadingMode("result");
    useReadingStore.getState().setQuestion("test");
    useReadingStore.getState().setSelectedCardIds(["major_00"]);
    useReadingStore.getState().setResultSummary("summary");
    useReadingStore.getState().resetReading();

    expect(useReadingStore.getState().readingMode).toBe("theme");
    expect(useReadingStore.getState().question).toBe("");
    expect(useReadingStore.getState().selectedCardIds).toEqual([]);
    expect(useReadingStore.getState().resultSummary).toBe("");
  });
});
