export type MonthStatus = "pending" | "shuffling" | "revealed" | "interpreting" | "done";

export interface TarotCardSummary {
  id?: string;
  name?: string;
  nameKr?: string;
  category?: string;
  number?: number;
  image?: string;
  imageUrl?: string;
}

export interface MonthData {
  id: string;
  month: number;
  year: number;
  label: string;
  status: MonthStatus;
}

export interface MonthReading {
  monthId: string;
  status: MonthStatus;
  card?: TarotCardSummary;
  isReversed?: boolean;
  interpretation?: string;
  error?: string;
}

export type ReadingSpread = "single" | "triple" | "yearly" | "monthly-select" | "theme";

export type ReadingMode = "theme" | "select" | "chat" | "result";

export type ReadingThemeId = "love" | "work" | "wealth" | "health" | "general";

export type ReadingChatRole = "assistant" | "user";

export interface ReadingChatMessage {
  id: string;
  role: ReadingChatRole;
  content: string;
}

export interface ReadingSelectedCard {
  cardId: string;
  imageUrl: string;
  name: string;
  category: string;
  number: number;
  isReversed: boolean;
  positionLabel: string;
  keywords: string[];
  meaning: string;
}

export interface ReadingThemeOption {
  id: ReadingThemeId;
  labelKey: string;
  descriptionKey: string;
  icon: string;
}
