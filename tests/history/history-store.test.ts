import { describe, expect, it } from "vitest";

describe("history store", () => {
  it("stores history items and selects them by session id", async () => {
    const { useHistoryStore } = await import("../../src/stores/history-store");

    useHistoryStore.getState().setHistory([
      {
        id: "session-1",
        type: "chat",
        title: "Love / Relationship",
        subtitle: "Will this relationship deepen?",
        createdAt: "2026-04-10T00:00:00.000Z",
        data: { summary: "summary" },
      },
    ]);
    useHistoryStore.getState().selectHistoryItem("session-1");

    expect(useHistoryStore.getState().selectedId).toBe("session-1");
    expect(useHistoryStore.getState().getHistoryItemById("session-1")?.title).toBe("Love / Relationship");
  });

  it("hydrates seed history when empty", async () => {
    const { useHistoryStore } = await import("../../src/stores/history-store");

    useHistoryStore.getState().setHistory([]);
    useHistoryStore.getState().hydrateSeedHistory();

    expect(useHistoryStore.getState().items.length).toBeGreaterThan(0);
    expect(useHistoryStore.getState().getHistoryItemById("history-1")?.type).toBe("chat");
  });
});
