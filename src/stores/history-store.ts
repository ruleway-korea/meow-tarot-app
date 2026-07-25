import { create } from "zustand";

import { historyService } from "../services/history-service";
import type { UnifiedHistoryItem } from "../types/history";

type HistoryIdentifier = {
  userId: string;
};

type HistoryState = {
  items: UnifiedHistoryItem[];
  selectedId: string | null;
  isLoading: boolean;
  error: string | null;
  page: number;
  pageSize: number;
  hasMore: boolean;
  totalCount: number;
  lastIdentifier: HistoryIdentifier | null;
  setHistory: (items: UnifiedHistoryItem[]) => void;
  appendHistory: (item: UnifiedHistoryItem) => void;
  selectHistoryItem: (id: string | null) => void;
  getHistoryItemById: (id: string) => UnifiedHistoryItem | null;
  loadHistory: (identifier: HistoryIdentifier) => Promise<void>;
  loadMoreHistory: () => Promise<void>;
};

export const useHistoryStore = create<HistoryState>((set, get) => ({
  items: [],
  selectedId: null,
  isLoading: false,
  error: null,
  page: 0,
  pageSize: 20,
  hasMore: false,
  totalCount: 0,
  lastIdentifier: null,

  setHistory: (items) => set({ items }),

  appendHistory: (item) =>
    set({
      items: [item, ...get().items.filter((existing) => existing.id !== item.id)],
    }),

  selectHistoryItem: (id) => set({ selectedId: id }),

  getHistoryItemById: (id) => get().items.find((item) => item.id === id) ?? null,

  loadHistory: async (identifier) => {
    const { pageSize } = get();
    set({ isLoading: true, error: null, page: 0, lastIdentifier: identifier });

    try {
      const result = await historyService.getUnifiedHistory({
        userId: identifier.userId,
        page: 0,
        pageSize,
      });

      set({
        items: result.history,
        page: result.currentPage,
        hasMore: result.hasMore,
        totalCount: result.totalCount,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Failed to load history",
      });
    }
  },

  loadMoreHistory: async () => {
    const { lastIdentifier, hasMore, isLoading, page, pageSize, items } = get();

    if (!lastIdentifier || !hasMore || isLoading) {
      return;
    }

    const nextPage = page + 1;
    set({ isLoading: true, error: null });

    try {
      const result = await historyService.getUnifiedHistory({
        userId: lastIdentifier.userId,
        page: nextPage,
        pageSize,
      });

      set({
        items: [...items, ...result.history],
        page: result.currentPage,
        hasMore: result.hasMore,
        totalCount: result.totalCount,
        isLoading: false,
        error: null,
      });
    } catch (error) {
      set({
        isLoading: false,
        error: error instanceof Error ? error.message : "Failed to load more history",
      });
    }
  },
}));
