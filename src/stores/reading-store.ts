import { create } from "zustand";

import type {
  ReadingChatMessage,
  ReadingMode,
  ReadingSpread,
  ReadingThemeId,
} from "../types/reading";

type ReadingState = {
  readingMode: ReadingMode;
  themeId: ReadingThemeId;
  spread: ReadingSpread;
  question: string;
  selectedCardIds: string[];
  chatMessages: ReadingChatMessage[];
  resultSummary: string;
  sessionId: string;
  setReadingMode: (readingMode: ReadingMode) => void;
  setThemeId: (themeId: ReadingThemeId) => void;
  setSpread: (spread: ReadingSpread) => void;
  setQuestion: (question: string) => void;
  setSelectedCardIds: (selectedCardIds: string[]) => void;
  setChatMessages: (chatMessages: ReadingChatMessage[]) => void;
  appendChatMessage: (message: ReadingChatMessage) => void;
  setResultSummary: (resultSummary: string) => void;
  setSessionId: (sessionId: string) => void;
  resetReading: () => void;
};

const initialState = {
  readingMode: "theme" as ReadingMode,
  themeId: "general" as ReadingThemeId,
  spread: "single" as ReadingSpread,
  question: "",
  selectedCardIds: [] as string[],
  chatMessages: [] as ReadingChatMessage[],
  resultSummary: "",
  sessionId: "",
};

export const useReadingStore = create<ReadingState>((set, get) => ({
  ...initialState,

  setReadingMode: (readingMode) => set({ readingMode }),

  setThemeId: (themeId) => set({ themeId }),

  setSpread: (spread) => set({ spread }),

  setQuestion: (question) => set({ question }),

  setSelectedCardIds: (selectedCardIds) =>
    set({
      selectedCardIds: Array.from(new Set(selectedCardIds)),
    }),

  setChatMessages: (chatMessages) => set({ chatMessages }),

  appendChatMessage: (message) =>
    set({
      chatMessages: [...get().chatMessages, message],
    }),

  setResultSummary: (resultSummary) => set({ resultSummary }),

  setSessionId: (sessionId: string) => set({ sessionId }),

  resetReading: () => set({ ...initialState, sessionId: "" }),
}));
