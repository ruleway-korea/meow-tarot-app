import type { TarotCardSummary } from "./reading";

export type HistoryEntryType = "chat" | "yearly" | "monthly-select" | "talisman";

export interface ReadingHistoryCard extends TarotCardSummary {
  isReversed?: boolean;
  interpretation?: string;
}

export interface ReadingHistoryRecord {
  id?: string;
  userId?: string | null;
  guestId?: string | null;
  question?: string;
  theme?: string;
  readingType: string;
  cards: ReadingHistoryCard[];
  interpretationSummary?: string;
  resultImageUrl?: string;
  createdAt?: string;
}

export interface UnifiedHistoryItem {
  id: string;
  type: HistoryEntryType;
  title: string;
  subtitle: string;
  createdAt: string;
  data: unknown;
}

export interface UnifiedHistoryPage {
  history: UnifiedHistoryItem[];
  totalCount: number;
  hasMore: boolean;
  currentPage: number;
}
