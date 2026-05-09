import { create } from "zustand";

import tarotDataFull from "../data/tarot-data-full.json";
import type { UnifiedHistoryItem } from "../types/history";

const cards = tarotDataFull as Array<{
  name_en: string;
  image_url: string;
  category: string;
  number: number;
  upright_meaning_en: string;
}>;

function buildSeedHistory(): UnifiedHistoryItem[] {
  return [
    {
      id: "history-1",
      type: "chat",
      title: "Love / Relationship",
      subtitle: "Will this relationship deepen?",
      createdAt: "2026-04-12T10:00:00.000Z",
      data: {
        summary: "The spread suggests a deeper bond through direct communication.",
        cards: cards.slice(0, 3),
      },
    },
    {
      id: "history-2",
      type: "yearly",
      title: "2026 Yearly Forecast",
      subtitle: "12-card yearly reading",
      createdAt: "2026-04-10T08:30:00.000Z",
      data: {
        summary: "The year opens slowly and gains momentum through summer.",
        cards: cards.slice(3, 15),
      },
    },
    {
      id: "history-3",
      type: "talisman",
      title: "Lucky Talisman",
      subtitle: "Protection for confidence and focus",
      createdAt: "2026-04-08T15:15:00.000Z",
      data: {
        summary: "A moonlit charm for calm focus.",
      },
    },
  ];
}

type HistoryState = {
  items: UnifiedHistoryItem[];
  selectedId: string | null;
  setHistory: (items: UnifiedHistoryItem[]) => void;
  appendHistory: (item: UnifiedHistoryItem) => void;
  selectHistoryItem: (id: string | null) => void;
  getHistoryItemById: (id: string) => UnifiedHistoryItem | null;
  hydrateSeedHistory: () => void;
};

export const useHistoryStore = create<HistoryState>((set, get) => ({
  items: [],
  selectedId: null,

  setHistory: (items) => set({ items }),

  appendHistory: (item) =>
    set({
      items: [item, ...get().items.filter((existing) => existing.id !== item.id)],
    }),

  selectHistoryItem: (id) => set({ selectedId: id }),

  getHistoryItemById: (id) => get().items.find((item) => item.id === id) ?? null,

  hydrateSeedHistory: () => {
    const currentItems = get().items;

    if (currentItems.length > 0) {
      return;
    }

    set({ items: buildSeedHistory() });
  },
}));
