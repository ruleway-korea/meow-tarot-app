import tarotDataFull from "../../data/tarot-data-full.json";
import { getCurrentLocale, t } from "../../lib/i18n/runtime";
import { getMessageValue, messageCatalogs } from "../../lib/i18n/messages";
import type {
  ReadingMode,
  ReadingSelectedCard,
  ReadingSpread,
  ReadingThemeId,
  ReadingThemeOption,
} from "../../types/reading";

import {
  getCardsDrawnCopy,
  getFollowUpReply,
  getFocusCardsCopy,
  getReadingDeckTitle,
  getReadingIntro,
  getSummaryIntro,
  getThemeIconCopy,
} from "./reading-copy";

type TarotCard = (typeof tarotDataFull)[number];
type CardSource = TarotCard & { image_url: string };

const monthFallbacks: Record<"ko" | "en" | "vi", string[]> = {
  ko: ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  vi: ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"],
};

export const readingThemes: ReadingThemeOption[] = [
  {
    id: "love",
    labelKey: "ReadingMode.theme_love",
    descriptionKey: "ReadingMode.theme_love",
    icon: "LO",
  },
  {
    id: "work",
    labelKey: "ReadingMode.theme_work",
    descriptionKey: "ReadingMode.theme_work",
    icon: "WK",
  },
  {
    id: "wealth",
    labelKey: "ReadingMode.theme_wealth",
    descriptionKey: "ReadingMode.theme_wealth",
    icon: "$$",
  },
  {
    id: "health",
    labelKey: "ReadingMode.theme_health",
    descriptionKey: "ReadingMode.theme_health",
    icon: "HL",
  },
  {
    id: "general",
    labelKey: "ReadingMode.theme_general",
    descriptionKey: "ReadingMode.theme_general",
    icon: "AL",
  },
];

export function normalizeReadingMode(value: string | null | undefined): ReadingMode {
  if (value === "select" || value === "chat" || value === "result" || value === "theme") {
    return value;
  }

  return "theme";
}

export function normalizeReadingSpread(value: string | null | undefined): ReadingSpread {
  if (
    value === "single" ||
    value === "triple" ||
    value === "yearly" ||
    value === "monthly-select" ||
    value === "theme"
  ) {
    return value;
  }

  return "single";
}

export function normalizeThemeId(value: string | null | undefined): ReadingThemeId {
  if (value === "love" || value === "work" || value === "wealth" || value === "health" || value === "general") {
    return value;
  }

  return "general";
}

export function getThemeLabel(themeId: ReadingThemeId): string {
  const theme = readingThemes.find((item) => item.id === themeId);
  return theme ? t(theme.labelKey, theme.labelKey) : t("ReadingMode.theme_general", "General / Daily");
}

export function getThemeDescription(themeId: ReadingThemeId): string {
  const theme = readingThemes.find((item) => item.id === themeId);
  return theme ? t(theme.descriptionKey, theme.descriptionKey) : t("ReadingMode.theme_general", "General / Daily");
}

export function getThemeIcon(themeId: ReadingThemeId): string {
  return readingThemes.find((item) => item.id === themeId)?.icon ?? getThemeIconCopy(themeId);
}

export function getLocalizedCardName(card: CardSource, locale = getCurrentLocale()) {
  switch (locale) {
    case "ko":
      return card.name_kr || card.name_en || card.name_vn;
    case "vi":
      return card.name_vn || card.name_en || card.name_kr;
    default:
      return card.name_en || card.name_kr || card.name_vn;
  }
}

export function getLocalizedCardKeywords(card: CardSource, locale = getCurrentLocale(), isReversed = false) {
  if (locale === "ko") {
    return isReversed ? card.reversed_keywords_kr : card.upright_keywords_kr;
  }

  if (locale === "vi") {
    return isReversed ? card.reversed_keywords_vn : card.upright_keywords_vn;
  }

  return isReversed ? card.reversed_keywords_en : card.upright_keywords_en;
}

export function getLocalizedCardMeaning(card: CardSource, locale = getCurrentLocale(), isReversed = false) {
  if (locale === "ko") {
    return isReversed ? card.reversed_meaning_kr : card.upright_meaning_kr;
  }

  if (locale === "vi") {
    return isReversed ? card.reversed_meaning_vn : card.upright_meaning_vn;
  }

  return isReversed ? card.reversed_meaning_en : card.upright_meaning_en;
}

function hashSeed(input: string) {
  let hash = 0;

  for (let index = 0; index < input.length; index += 1) {
    hash = Math.imul(31, hash) + input.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash);
}

function getThemeCardPool(themeId: ReadingThemeId) {
  const cards = tarotDataFull as CardSource[];

  switch (themeId) {
    case "love":
      return cards.filter((card) => card.category === "Cups" || card.name_en === "The Lovers");
    case "work":
      return cards.filter((card) => card.category === "Wands");
    case "wealth":
      return cards.filter((card) => card.category === "Pentacles");
    case "health":
      return cards.filter((card) => card.category === "Swords");
    default:
      return cards;
  }
}

function getSpreadCount(spread: ReadingSpread) {
  if (spread === "yearly") {
    return 12;
  }

  if (spread === "single" || spread === "monthly-select") {
    return 1;
  }

  return 3;
}

export function getSelectionCount(spread: ReadingSpread) {
  return getSpreadCount(spread);
}

export function getCardByImageUrl(imageUrl: string) {
  return (tarotDataFull as CardSource[]).find((card) => card.image_url === imageUrl) ?? null;
}

function getLocalizedMonthLabel(index: number) {
  const locale = getCurrentLocale();
  const months = getMessageValue(messageCatalogs[locale], "ReadingMode.months");

  if (Array.isArray(months)) {
    const label = months[index];
    if (typeof label === "string" && label.trim()) {
      return label;
    }
  }

  return monthFallbacks[locale][index] ?? String(index + 1);
}

export function getPositionLabel(spread: ReadingSpread, index: number): string {
  if (spread === "triple") {
    const labels = [t("Result.past", "Past / Root"), t("Result.present", "Present / Action"), t("Result.future", "Future / Outcome")];
    return labels[index] ?? labels[1];
  }

  if (spread === "yearly") {
    return getLocalizedMonthLabel(index);
  }

  return t("ReadingMode.single_card", "Single Card");
}

function pickUniqueCards(cards: CardSource[], count: number, seed: string) {
  if (cards.length === 0 || count <= 0) {
    return [];
  }

  const picks: CardSource[] = [];
  const startIndex = hashSeed(seed) % cards.length;
  const step = Math.max(1, (hashSeed(`${seed}:step`) % (cards.length - 1 || 1)) + 1);
  let index = startIndex;
  let attempts = 0;

  while (picks.length < Math.min(count, cards.length) && attempts < cards.length * 4) {
    const candidate = cards[index % cards.length];
    if (!picks.includes(candidate)) {
      picks.push(candidate);
    }

    index += step;
    attempts += 1;
  }

  return picks;
}

function getReadingContextLabel(themeId: ReadingThemeId, spread: ReadingSpread) {
  if (spread === "yearly" || spread === "monthly-select") {
    return getReadingDeckTitle(spread);
  }

  return getThemeLabel(themeId);
}

export function buildCandidateCards(themeId: ReadingThemeId, question: string, spread: ReadingSpread, count = 12) {
  const pool = getThemeCardPool(themeId);
  const seed = `${themeId}:${question}:${spread}:candidates`;
  return pickUniqueCards(pool, count, seed);
}

export function buildSelectedCards(themeId: ReadingThemeId, question: string, spread: ReadingSpread) {
  const pool = getThemeCardPool(themeId);
  const selectionCount = getSpreadCount(spread);
  const selectedCards = pickUniqueCards(pool, selectionCount, `${themeId}:${question}:${spread}:selection`);

  return selectedCards.map((card, index) => {
    const isReversed = hashSeed(`${card.image_url}:${themeId}:${question}:${spread}:${index}`) % 2 === 1;
    const locale = getCurrentLocale();

    return {
      cardId: card.image_url,
      imageUrl: card.image_url,
      name: getLocalizedCardName(card, locale),
      category: card.category,
      number: card.number,
      isReversed,
      positionLabel: getPositionLabel(spread, index),
      keywords: getLocalizedCardKeywords(card, locale, isReversed),
      meaning: getLocalizedCardMeaning(card, locale, isReversed),
    } satisfies ReadingSelectedCard;
  });
}

export function resolveSelectedCards(
  selectedCardIds: string[],
  themeId: ReadingThemeId,
  question: string,
  spread: ReadingSpread,
): ReadingSelectedCard[] {
  return selectedCardIds
    .map((cardId, index) => {
      const card = getCardByImageUrl(cardId);

      if (!card) {
        return null;
      }

      const isReversed = hashSeed(`${card.image_url}:${themeId}:${question}:${spread}:${index}`) % 2 === 1;
      const locale = getCurrentLocale();

      return {
        cardId: card.image_url,
        imageUrl: card.image_url,
        name: getLocalizedCardName(card, locale),
        category: card.category,
        number: card.number,
        isReversed,
        positionLabel: getPositionLabel(spread, index),
        keywords: getLocalizedCardKeywords(card, locale, isReversed),
        meaning: getLocalizedCardMeaning(card, locale, isReversed),
      } satisfies ReadingSelectedCard;
    })
    .filter((card): card is ReadingSelectedCard => card !== null);
}

export function buildResultSummary(themeId: ReadingThemeId, question: string, cards: ReadingSelectedCard[], spread: ReadingSpread) {
  const prompt = question.trim() ? question.trim() : t("Result.default_question", "General Inquiry");
  const contextLabel = getReadingContextLabel(themeId, spread);
  const cardsSummary = cards
    .map((card) => `${card.positionLabel}: ${card.keywords.slice(0, 3).join(", ")}`)
    .join(" ");

  return [
    getSummaryIntro(contextLabel, prompt),
    cards.length > 0 ? getFocusCardsCopy(cards) : "",
    cardsSummary,
  ]
    .filter(Boolean)
    .join("\n\n");
}

export function buildConversation(themeId: ReadingThemeId, question: string, spread: ReadingSpread, cards: ReadingSelectedCard[]) {
  const prompt = question.trim() ? question.trim() : t("Result.default_question", "General Inquiry");
  const contextLabel = getReadingContextLabel(themeId, spread);

  return [
    {
      id: `assistant-${themeId}-intro`,
      role: "assistant" as const,
      content: getReadingIntro(contextLabel, prompt),
    },
    {
      id: `user-${themeId}-question`,
      role: "user" as const,
      content: prompt,
    },
    {
      id: `assistant-${themeId}-cards`,
      role: "assistant" as const,
      content: getCardsDrawnCopy(cards),
    },
  ];
}

export function buildFollowUpReply(
  themeId: ReadingThemeId,
  question: string,
  spread: ReadingSpread,
  cards: ReadingSelectedCard[],
  userMessage: string,
) {
  const prompt = userMessage.trim();
  const contextLabel = getReadingContextLabel(themeId, spread);
  const questionLabel = question.trim() || t("Result.default_question", "General Inquiry");

  return getFollowUpReply(contextLabel, questionLabel, cards, prompt);
}
