import { beforeEach, describe, expect, it, vi } from "vitest";

const historyServiceMock = vi.hoisted(() => ({
  getUnifiedHistory: vi.fn(),
}));

vi.mock("../../src/services/history-service", () => ({
  historyService: historyServiceMock,
}));

describe("history store", () => {
  beforeEach(() => {
    vi.resetModules();
    historyServiceMock.getUnifiedHistory.mockReset();
  });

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

  it("loads real unified history through the history service", async () => {
    historyServiceMock.getUnifiedHistory.mockResolvedValueOnce({
      history: [
        {
          id: "session-2",
          type: "yearly",
          title: "2026 Yearly Forecast",
          subtitle: "12-card yearly reading",
          createdAt: "2026-04-10T00:00:00.000Z",
          data: { summary: "real data" },
        },
      ],
      totalCount: 1,
      hasMore: false,
      currentPage: 0,
    });

    const { useHistoryStore } = await import("../../src/stores/history-store");

    useHistoryStore.getState().setHistory([]);
    await useHistoryStore.getState().loadHistory({ userId: "user-1" });

    expect(historyServiceMock.getUnifiedHistory).toHaveBeenCalledWith({
      userId: "user-1",
      page: 0,
      pageSize: 20,
    });
    expect(useHistoryStore.getState().items).toHaveLength(1);
    expect(useHistoryStore.getState().getHistoryItemById("session-2")?.data).toEqual({ summary: "real data" });
    expect(useHistoryStore.getState().isLoading).toBe(false);
    expect(useHistoryStore.getState().error).toBeNull();
  });
});
