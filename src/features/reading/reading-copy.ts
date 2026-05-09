import { getCurrentLocale, t } from "../../lib/i18n/runtime";

import type { ReadingSelectedCard, ReadingSpread, ReadingThemeId } from "../../types/reading";

type Locale = "ko" | "en" | "vi";

const copy = {
  deckTitle: {
    single: { ko: "1장 뽑기", en: "Single Card", vi: "1 lá bài" },
    triple: { ko: "3장 스프레드", en: "3-Card Spread", vi: "Bộ 3 lá" },
    yearly: { ko: "연간 운세", en: "Yearly Forecast", vi: "Dự báo Năm" },
    monthlySelect: { ko: "달 선택", en: "Select Months", vi: "Chọn Tháng" },
    theme: { ko: "테마 타로", en: "Thematic Reading", vi: "Trải bài theo chủ đề" },
  },
  deckDescription: {
    single: { ko: "빠른 해석", en: "Quick Insight", vi: "Nhận định nhanh" },
    triple: { ko: "과거 / 현재 / 미래", en: "Past / Present / Future", vi: "Quá khứ / Hiện tại / Tương lai" },
    yearly: { ko: "12개월 자동 뽑기 • 즉시 결과", en: "12 months auto-draw • Instant results", vi: "Tự động rút 12 tháng • Kết quả tức thì" },
    monthlySelect: { ko: "원하는 달만 골라서 확인", en: "Select & reveal individual months", vi: "Chọn & xem từng tháng riêng biệt" },
    theme: { ko: "에너지를 모아보세요", en: "Focus your energy", vi: "Tập trung năng lượng của bạn" },
  },
  autoDraw: {
    ko: "자동 뽑기",
    en: "Auto Draw",
    vi: "Rút tự động",
  },
  confirmSelection: {
    ko: "선택 완료",
    en: "Confirm Selection",
    vi: "Xác nhận lựa chọn",
  },
  moreCardsNeeded: {
    ko: "카드 {count}장 더",
    en: "{count} more",
    vi: "Còn {count} lá",
  },
  upright: {
    ko: "정방향",
    en: "Upright",
    vi: "Xuôi",
  },
  send: {
    ko: "보내기",
    en: "Send",
    vi: "Gửi",
  },
  changeCards: {
    ko: "카드 바꾸기",
    en: "Change Cards",
    vi: "Đổi lá",
  },
  backToChat: {
    ko: "채팅으로",
    en: "Back to Chat",
    vi: "Về chat",
  },
  selectedCards: {
    ko: "선택한 카드",
    en: "Selected Cards",
    vi: "Lá bài đã chọn",
  },
  readingReady: {
    ko: "{context} 읽기 준비 완료냥. 미오가 {prompt}에 집중하고 있어요.",
    en: "{context} reading ready. Mio is focusing on {prompt}.",
    vi: "{context} sẵn sàng. Mio đang tập trung vào {prompt}.",
  },
  cardsDrawn: {
    ko: "{count}장의 카드가 나왔어요: {cards}.",
    en: "{count} cards drawn: {cards}.",
    vi: "{count} lá bài đã được rút: {cards}.",
  },
  focusCards: {
    ko: "집중 카드: {cards}",
    en: "Focus cards: {cards}",
    vi: "Lá bài tập trung: {cards}",
  },
  followUpReply: {
    ko: "{context}에 대해 미오는 \"{prompt}\"를 들었고 {cards}를 다시 바라봐요. 메시지는 {question}과 가깝게 이어져요.",
    en: 'For {context}, Mio hears "{prompt}" and keeps returning to {cards}. The message stays close to {question}.',
    vi: 'Với {context}, Mio nghe "{prompt}" và vẫn quay lại với {cards}. Thông điệp vẫn gần với {question}.',
  },
} as const;

function format(template: string, variables: Record<string, string | number>) {
  return Object.entries(variables).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template,
  );
}

function getLocale(): Locale {
  return getCurrentLocale() as Locale;
}

function localizedCopy<T extends Record<Locale, string>>(value: T) {
  const locale = getLocale();
  return value[locale] ?? value.en;
}

export function getReadingDeckTitle(spread: ReadingSpread) {
  switch (spread) {
    case "yearly":
      return t("ReadingMode.yearly_title", localizedCopy(copy.deckTitle.yearly));
    case "monthly-select":
      return t("Reading.select_months", localizedCopy(copy.deckTitle.monthlySelect));
    case "triple":
      return t("ReadingMode.three_card", localizedCopy(copy.deckTitle.triple));
    case "theme":
      return t("ReadingMode.theme_title", localizedCopy(copy.deckTitle.theme));
    default:
      return t("ReadingMode.single_card", localizedCopy(copy.deckTitle.single));
  }
}

export function getReadingDeckDescription(spread: ReadingSpread) {
  switch (spread) {
    case "yearly":
      return t("ReadingMode.full_year_desc", localizedCopy(copy.deckDescription.yearly));
    case "monthly-select":
      return t("ReadingMode.monthly_pick_desc", localizedCopy(copy.deckDescription.monthlySelect));
    case "triple":
      return t("ReadingMode.three_desc", localizedCopy(copy.deckDescription.triple));
    case "theme":
      return t("ReadingMode.theme_subtitle", localizedCopy(copy.deckDescription.theme));
    default:
      return t("ReadingMode.single_desc", localizedCopy(copy.deckDescription.single));
  }
}

export function getReadingAutoDrawLabel(spread: ReadingSpread) {
  if (spread === "yearly") {
    return localizedCopy(copy.autoDraw);
  }

  return t("ReadingMode.reveal_card", localizedCopy(copy.autoDraw));
}

export function getReadingCtaLabel(remainingCount: number) {
  if (remainingCount <= 0) {
    return t("Reading.confirm_selection", localizedCopy(copy.confirmSelection));
  }

  return format(t("Reading.more_cards_needed", localizedCopy(copy.moreCardsNeeded)), { count: remainingCount });
}

export function getCardOrientationLabel(isReversed: boolean) {
  return isReversed ? t("Result.reversed_pos", "Reversed") : t("Result.upright_pos", localizedCopy(copy.upright));
}

export function getSendLabel() {
  return t("Chat.send", localizedCopy(copy.send));
}

export function getChangeCardsLabel() {
  return t("Reading.change_cards", localizedCopy(copy.changeCards));
}

export function getBackToChatLabel() {
  return t("Reading.back_to_chat", localizedCopy(copy.backToChat));
}

export function getSelectedCardsSectionLabel() {
  return t("Reading.selected_cards", localizedCopy(copy.selectedCards));
}

export function getReadingIntro(contextLabel: string, prompt: string) {
  return format(t("Chat.reading_ready", localizedCopy(copy.readingReady)), {
    context: contextLabel,
    prompt,
  });
}

export function getCardsDrawnCopy(cards: ReadingSelectedCard[]) {
  return format(t("Chat.cards_drawn", localizedCopy(copy.cardsDrawn)), {
    count: cards.length,
    cards: cards.map((card) => card.name).join(", "),
  });
}

export function getSummaryIntro(contextLabel: string, prompt: string) {
  return `${contextLabel}: ${prompt}`;
}

export function getFocusCardsCopy(cards: ReadingSelectedCard[]) {
  return format(t("Result.focus_cards", localizedCopy(copy.focusCards)), {
    cards: cards.map((card) => card.name).join(", "),
  });
}

export function getFollowUpReply(contextLabel: string, question: string, cards: ReadingSelectedCard[], prompt: string) {
  return format(t("Chat.follow_up_reply", localizedCopy(copy.followUpReply)), {
    context: contextLabel,
    prompt,
    cards: cards.map((card) => card.name).join(", "),
    question,
  });
}

export function getThemeIconCopy(themeId: ReadingThemeId) {
  switch (themeId) {
    case "love":
      return "LO";
    case "work":
      return "WK";
    case "wealth":
      return "$$";
    case "health":
      return "HL";
    default:
      return "AL";
  }
}
