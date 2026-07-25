import { create } from "zustand";

import { MONTHLY_READING_COST, YEARLY_READING_COST } from "../constants/credit-costs";
import { buildOrientationPayload } from "../lib/reading/card-orientation";
import { aiApi } from "../services/ai-api";
import { authService } from "../services/auth-service";
import { creditService } from "../services/credit-service";
import { historyService } from "../services/history-service";
import { tarotService, type TarotCard } from "../services/tarot-service";
import type { MonthStatus } from "../types/reading";

export type YearMonthReading = {
  monthId: string;
  status: MonthStatus;
  card?: TarotCard;
  isReversed?: boolean;
  interpretation?: string;
  error?: string;
};

interface YearlyReadingState {
  readings: Record<string, YearMonthReading>;
  allCards: TarotCard[];
  usedCardIds: Set<string>;
  isInitialized: boolean;
  currentReadingId: string | null;
  initialize: () => Promise<void>;
  startReading: (monthId: string, locale: string, userId?: string) => Promise<{ success: boolean; error?: string }>;
  startYearlyReading: (monthIds: string[], locale: string, userId?: string) => Promise<{ success: boolean; error?: string }>;
  revealCard: (monthId: string, locale: string) => Promise<void>;
  revealYearlyReading: (monthIds: string[], locale: string) => Promise<void>;
  requestInterpretation: (monthId: string, card: TarotCard, isReversed: boolean, locale: string) => Promise<void>;
  getMonthReading: (monthId: string) => YearMonthReading | undefined;
  saveYearlyReading: (
    identifier: { userId?: string; guestId?: string },
    readingType: "yearly" | "monthly-select",
  ) => Promise<{ success: boolean; error?: string }>;
  reset: () => void;
}

async function resolveIdentifier(userId?: string) {
  const effectiveUserId =
    typeof userId === "string"
      ? userId
      : typeof (await authService.getUser())?.id === "string"
        ? String((await authService.getUser())!.id)
        : undefined;
  const guestId = !effectiveUserId ? await authService.getGuestId() : undefined;
  return effectiveUserId ? { userId: effectiveUserId } : guestId ? { guestId } : null;
}

export const useYearlyReadingStore = create<YearlyReadingState>((set, get) => ({
  readings: {},
  allCards: [],
  usedCardIds: new Set(),
  isInitialized: false,
  currentReadingId: null,

  initialize: async () => {
    if (get().isInitialized) return;
    try {
      const cards = await tarotService.getAllCards();
      set({ allCards: cards, isInitialized: true });
    } catch (error) {
      console.warn("Failed to initialize yearly reading store:", error);
    }
  },

  startYearlyReading: async (monthIds, _locale, userId) => {
    const cost = YEARLY_READING_COST;
    const identifier = await resolveIdentifier(userId);
    if (!identifier) return { success: false, error: "no_identifier" };

    try {
      const credits = await creditService.getCredits(identifier);
      if (credits.free_credits + credits.paid_credits < cost) {
        return { success: false, error: "insufficient_credits_yearly" };
      }
      const ok = await creditService.useCredits(identifier, cost, "yearly");
      if (!ok) return { success: false, error: "credit_deduction_fail" };
    } catch {
      return { success: false, error: "credit_check_fail" };
    }

    const newReadings = { ...get().readings };
    monthIds.forEach((id) => {
      newReadings[id] = { monthId: id, status: "shuffling" };
    });
    set({ readings: newReadings });
    return { success: true };
  },

  revealYearlyReading: async (monthIds, locale) => {
    const state = get();
    const available = state.allCards.filter((c) => !state.usedCardIds.has(c.id));
    if (available.length < monthIds.length) return;

    const shuffled = [...available].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, monthIds.length);
    const newReadings = { ...state.readings };
    const newUsed = new Set(state.usedCardIds);

    monthIds.forEach((id, idx) => {
      const card = selected[idx];
      const isReversed = Math.random() > 0.5;
      newUsed.add(card.id);
      newReadings[id] = { monthId: id, status: "revealed", card, isReversed };
    });

    set({ readings: newReadings, usedCardIds: newUsed });

    monthIds.forEach((id) => {
      const reading = newReadings[id];
      if (reading.card) {
        void get().requestInterpretation(id, reading.card, reading.isReversed ?? false, locale);
      }
    });
  },

  startReading: async (monthId, _locale, userId) => {
    const existing = get().readings[monthId];
    if (existing && (existing.status === "shuffling" || existing.status === "interpreting")) {
      return { success: false, error: "reading_in_progress" };
    }

    const identifier = await resolveIdentifier(userId);
    if (!identifier) return { success: false, error: "no_identifier" };

    try {
      const credits = await creditService.getCredits(identifier);
      if (credits.free_credits + credits.paid_credits < MONTHLY_READING_COST) {
        return { success: false, error: "insufficient_credits" };
      }
      const ok = await creditService.useCredits(identifier, MONTHLY_READING_COST, "monthly");
      if (!ok) return { success: false, error: "credit_deduction_fail" };
    } catch {
      return { success: false, error: "credit_check_fail" };
    }

    set((s) => ({
      readings: { ...s.readings, [monthId]: { monthId, status: "shuffling" } },
    }));
    return { success: true };
  },

  revealCard: async (monthId, locale) => {
    const state = get();
    const available = state.allCards.filter((c) => !state.usedCardIds.has(c.id));
    if (available.length === 0) {
      set((s) => ({
        readings: { ...s.readings, [monthId]: { monthId, status: "pending", error: "no_cards" } },
      }));
      return;
    }

    const card = available[Math.floor(Math.random() * available.length)];
    const isReversed = Math.random() > 0.5;
    const newUsed = new Set(state.usedCardIds);
    newUsed.add(card.id);

    set((s) => ({
      usedCardIds: newUsed,
      readings: { ...s.readings, [monthId]: { monthId, status: "revealed", card, isReversed } },
    }));

    await get().requestInterpretation(monthId, card, isReversed, locale);
  },

  requestInterpretation: async (monthId, card, isReversed, locale) => {
    set((s) => ({
      readings: {
        ...s.readings,
        [monthId]: { ...s.readings[monthId], status: "interpreting" },
      },
    }));

    const [year, monthNum] = monthId.split("-");
    const periodText = locale === "ko" ? `${year}년 ${monthNum}월` : locale === "vi" ? `${monthNum}/${year}` : `${monthNum}/${year}`;
    const failMessages: Record<string, string> = {
      ko: "해석을 불러오는 데 실패했습니다냥. 😿",
      en: "Failed to load interpretation. 😿",
      vi: "Tải lời giải thất bại. 😿",
    };

    try {
      let interpretation = "";
      if (aiApi.isConfigured()) {
        await aiApi.streamFortune(
          {
            userContext: `월간 운세 (${periodText})`,
            cardSelection: {
              type: "fortune",
              period: periodText,
              cards: [{
                key: card.id,
                name: card.name_en,
                ...buildOrientationPayload(isReversed),
              }],
            },
            locale,
          },
          (chunk) => {
            interpretation += chunk.text;
            set((s) => ({
              readings: {
                ...s.readings,
                [monthId]: { ...s.readings[monthId], interpretation },
              },
            }));
          },
        );
      } else {
        interpretation = card[`upright_meaning_${locale === "ko" ? "kr" : locale === "vi" ? "vn" : "en"}` as keyof TarotCard] as string;
      }

      set((s) => ({
        readings: {
          ...s.readings,
          [monthId]: { ...s.readings[monthId], status: "done", interpretation },
        },
      }));
    } catch {
      set((s) => ({
        readings: {
          ...s.readings,
          [monthId]: {
            ...s.readings[monthId],
            status: "done",
            interpretation: failMessages[locale] ?? failMessages.en,
          },
        },
      }));
    }
  },

  getMonthReading: (monthId) => get().readings[monthId],

  saveYearlyReading: async (identifier, readingType) => {
    const state = get();
    const completed = Object.values(state.readings).filter((r) => r.status === "done" && r.card);
    if (completed.length === 0) return { success: false, error: "empty" };

    try {
      const cards = completed.map((r) => ({
        monthId: r.monthId,
        card_name: r.card?.name_en,
        card_name_kr: r.card?.name_kr,
        card_image: r.card?.image_url,
        isReversed: r.isReversed,
        interpretation: r.interpretation,
      }));

      const summary = completed
        .map((r) => {
          const [y, mStr] = r.monthId.split("-");
          return `[${y}-${mStr}] ${r.interpretation ?? ""}`;
        })
        .join("\n\n");

      const record = {
        userId: identifier.userId,
        guestId: identifier.guestId,
        readingType,
        question: readingType === "yearly" ? "Yearly Forecast" : "Monthly Forecast",
        cards,
        interpretationSummary: summary,
      };

      if (state.currentReadingId) {
        await historyService.updateReading(state.currentReadingId, record);
      } else {
        const saved = await historyService.saveReading(record);
        if (saved && typeof saved === "object" && "id" in saved && saved.id) {
          set({ currentReadingId: String(saved.id) });
        }
      }
      return { success: true };
    } catch {
      return { success: false, error: "save_fail" };
    }
  },

  reset: () => set({ readings: {}, usedCardIds: new Set(), currentReadingId: null }),
}));
