import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import tarotDataFull from "../../src/data/tarot-data-full.json";

const runtimeState = vi.hoisted(() => ({
  locale: "en" as "en" | "ko" | "vi",
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
}));

const readingState = vi.hoisted(() => ({
  readingMode: "result" as "theme" | "select" | "chat" | "result",
  themeId: "love" as "love" | "work" | "wealth" | "health" | "general",
  spread: "triple" as "single" | "triple" | "yearly" | "monthly-select" | "theme",
  question: "Will this relationship deepen?",
  selectedCardIds: [] as string[],
  chatMessages: [] as Array<{ id: string; role: "assistant" | "user"; content: string }>,
  resultSummary: "The spread points to a deepening bond with a need for honest communication.",
}));

function createHost(tag: string) {
  return function Host({ children, style, source, testID, accessibilityLabel, accessibilityRole, ...props }: any) {
    const {
      contentContainerStyle,
      showsVerticalScrollIndicator,
      showsHorizontalScrollIndicator,
      horizontal,
      ...domProps
    } = props;

    return React.createElement(
      tag,
      {
        ...domProps,
        ...(testID ? { "data-testid": testID } : {}),
        ...(accessibilityLabel ? { "aria-label": accessibilityLabel } : {}),
        ...(accessibilityRole ? { role: accessibilityRole } : {}),
        ...(source ? { "data-source": typeof source === "string" ? source : JSON.stringify(source) } : {}),
        "data-style": style ? "present" : "",
      },
      children,
    );
  };
}

vi.mock("react-native", () => {
  const HostButton = createHost("button");
  const HostImage = createHost("img");

  return {
    View: createHost("div"),
    Text: createHost("span"),
    TextInput: createHost("input"),
    ScrollView: createHost("div"),
    Alert: { alert: vi.fn() },
    Pressable: HostButton,
    Image: HostImage,
    StyleSheet: {
      create: <T extends Record<string, unknown>>(value: T) => value,
      flatten: (value: unknown) => value,
      absoluteFillObject: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
    },
    Platform: { OS: "web" },
    Share: { share: vi.fn(async () => undefined) },
    AppState: {
      addEventListener: () => ({ remove: () => undefined }),
    },
  };
});

vi.mock("react-native-safe-area-context", () => ({
  SafeAreaView: createHost("div"),
}));

vi.mock("expo-linear-gradient", () => ({
  LinearGradient: createHost("div"),
}));

vi.mock("expo-sharing", () => ({
  isAvailableAsync: vi.fn(async () => false),
  shareAsync: vi.fn(async () => undefined),
}));

vi.mock("expo-file-system", () => ({
  cacheDirectory: "/cache/",
  downloadAsync: vi.fn(async () => ({ status: 200, uri: "file:///cache/test.png" })),
  writeAsStringAsync: vi.fn(async () => undefined),
  EncodingType: { UTF8: "utf8" },
}));

vi.mock("expo-router", () => ({
  useRouter: () => ({
    push: runtimeState.push,
    replace: runtimeState.replace,
    back: runtimeState.back,
  }),
  useLocalSearchParams: () => ({}),
}));

vi.mock("../../src/features/reading/generated-card-image-map", () => ({
  bundledCardImages: new Proxy(
    {},
    {
      get: (_target, key) => String(key),
      has: () => true,
    },
  ),
}));

vi.mock("../../src/lib/i18n/runtime", () => ({
  getCurrentLocale: () => runtimeState.locale,
  t: (key: string, fallback?: string) => {
    const messages: Record<string, Record<string, string>> = {
      en: {
        "ReadingMode.theme_title": "Thematic Reading",
        "ReadingMode.theme_subtitle": "Focus your energy",
        "ReadingMode.question_prompt": "What is your question about {theme}?",
        "ReadingMode.question_placeholder": "e.g. Will I find love this month?",
        "ReadingMode.single_card": "Single Card",
        "ReadingMode.single_desc": "Quick Insight",
        "ReadingMode.three_card": "3-Card Spread",
        "ReadingMode.three_desc": "Past / Present / Future",
        "ReadingMode.reveal_card": "Reveal Card",
        "ReadingMode.yearly_title": "Yearly Forecast",
        "ReadingMode.yearly_subtitle": "Explore the timeline of your destiny",
        "ReadingMode.full_year_desc": "12 months auto-draw • Instant results",
        "ReadingMode.full_year": "Full Year Spread",
        "ReadingMode.theme_love": "Love / Relationship",
        "ReadingMode.theme_work": "Career / Work",
        "ReadingMode.theme_wealth": "Wealth / Money",
        "ReadingMode.theme_health": "Health / Healing",
        "ReadingMode.theme_general": "General / Daily",
        "Result.default_question": "General Inquiry",
        "Result.past": "Past / Root",
        "Result.present": "Present / Action",
        "Result.future": "Future / Outcome",
        "Result.reversed_pos": "Reversed",
        "Result.upright_pos": "Upright",
        "Result.meo_wisdom": "Meo's Wisdom",
        "Result.default_title": "Tarot Reading",
        "Result.go_home": "Go Home",
        "Result.yearly_monthly_title": "Yearly / Monthly Reading",
        "Yearly.return_home": "Go Home",
        "Chat.welcome": "Hello! I am Mio.",
        "Chat.interpreting": "Mio is reading your cards...",
        "Reading.invoking": "Invoking the cats...",
        "Reading.shuffling": "Shuffling...",
        "Reading.shuffling_desc": "Close your eyes and focus on your feeling.",
        "Reading.touch_to_stop": "Touch to Stop",
        "Reading.months.0": "Jan",
        "Reading.months.1": "Feb",
        "Reading.months.2": "Mar",
        "Reading.months.3": "Apr",
        "Reading.months.4": "May",
        "Reading.months.5": "Jun",
        "Reading.months.6": "Jul",
        "Reading.months.7": "Aug",
        "Reading.months.8": "Sep",
        "Reading.months.9": "Oct",
        "Reading.months.10": "Nov",
        "Reading.months.11": "Dec",
      },
      ko: {
        "ReadingMode.theme_title": "테마 타로",
        "ReadingMode.theme_subtitle": "에너지를 모아보세요",
        "ReadingMode.question_prompt": "{theme}에 대해 어떤 질문이 있나요?",
        "ReadingMode.question_placeholder": "예: 이번 달에 사랑을 만날 수 있을까요?",
        "ReadingMode.single_card": "1장 뽑기",
        "ReadingMode.single_desc": "빠른 해석",
        "ReadingMode.three_card": "3장 스프레드",
        "ReadingMode.three_desc": "과거 / 현재 / 미래",
        "ReadingMode.reveal_card": "카드 뽑기",
        "ReadingMode.yearly_title": "연간 운세",
        "ReadingMode.yearly_subtitle": "운명의 시간 흐름을 살펴보세요",
        "ReadingMode.full_year_desc": "12개월 자동 뽑기 • 즉시 결과",
        "ReadingMode.full_year": "1년 전체 스프레드",
        "ReadingMode.theme_love": "사랑 / 관계",
        "ReadingMode.theme_work": "커리어 / 일",
        "ReadingMode.theme_wealth": "재물 / 돈",
        "ReadingMode.theme_health": "건강 / 회복",
        "ReadingMode.theme_general": "일반 / 일상",
        "Result.default_question": "일반 질문",
        "Result.past": "과거 / 뿌리",
        "Result.present": "현재 / 행동",
        "Result.future": "미래 / 결과",
        "Result.reversed_pos": "역방향",
        "Result.upright_pos": "정방향",
        "Result.meo_wisdom": "묘의 지혜",
        "Result.default_title": "타로 해석",
        "Result.go_home": "홈으로",
        "Result.yearly_monthly_title": "연간/월간 Tarot 해석",
        "Yearly.return_home": "홈으로",
        "Chat.welcome": "안녕하세요! 미오예요.",
        "Chat.interpreting": "미오가 카드를 읽고 있어요...",
        "Reading.invoking": "고양이들을 불러오는 중...",
        "Reading.shuffling": "카드를 섞는 중...",
        "Reading.shuffling_desc": "눈을 감고 당신의 기운에 집중하세요.",
        "Reading.touch_to_stop": "터치해서 멈추기",
        "Reading.months.0": "1월",
        "Reading.months.1": "2월",
        "Reading.months.2": "3월",
        "Reading.months.3": "4월",
        "Reading.months.4": "5월",
        "Reading.months.5": "6월",
        "Reading.months.6": "7월",
        "Reading.months.7": "8월",
        "Reading.months.8": "9월",
        "Reading.months.9": "10월",
        "Reading.months.10": "11월",
        "Reading.months.11": "12월",
      },
      vi: {
        "ReadingMode.theme_title": "Trải bài theo chủ đề",
        "ReadingMode.theme_subtitle": "Tập trung năng lượng",
        "ReadingMode.question_prompt": "Câu hỏi của bạn về {theme} là gì?",
        "ReadingMode.question_placeholder": "Ví dụ: Tháng này tôi có tìm thấy tình yêu không?",
        "ReadingMode.single_card": "Một lá",
        "ReadingMode.single_desc": "Trực giác nhanh",
        "ReadingMode.three_card": "Trải 3 lá",
        "ReadingMode.three_desc": "Quá khứ / Hiện tại / Tương lai",
        "ReadingMode.reveal_card": "Mở bài",
        "ReadingMode.yearly_title": "Dự báo Năm",
        "ReadingMode.yearly_subtitle": "Khám phá dòng thời gian định mệnh của bạn",
        "ReadingMode.full_year_desc": "Tự động rút 12 tháng • Kết quả tức thì",
        "ReadingMode.full_year": "Trải bài 12 tháng",
        "ReadingMode.theme_love": "Tình yêu / Quan hệ",
        "ReadingMode.theme_work": "Công việc / Sự nghiệp",
        "ReadingMode.theme_wealth": "Tài lộc / Tiền bạc",
        "ReadingMode.theme_health": "Sức khỏe / Hồi phục",
        "ReadingMode.theme_general": "Tổng quan / Hằng ngày",
        "Result.default_question": "Tổng quan",
        "Result.past": "Quá khứ / Gốc rễ",
        "Result.present": "Hiện tại / Hành động",
        "Result.future": "Tương lai / Kết quả",
        "Result.reversed_pos": "Ngược chiều",
        "Result.upright_pos": "Xuôi chiều",
        "Result.meo_wisdom": "Trí tuệ của Meo",
        "Result.default_title": "Tarot Reading",
        "Result.go_home": "Về trang chủ",
        "Chat.welcome": "Xin chào! Tôi là Mio.",
        "Chat.interpreting": "Mio đang đọc lá bài của bạn...",
        "Reading.invoking": "Đang gọi năng lượng mèo...",
        "Reading.months.0": "Thg 1",
        "Reading.months.1": "Thg 2",
        "Reading.months.2": "Thg 3",
        "Reading.months.3": "Thg 4",
        "Reading.months.4": "Thg 5",
        "Reading.months.5": "Thg 6",
        "Reading.months.6": "Thg 7",
        "Reading.months.7": "Thg 8",
        "Reading.months.8": "Thg 9",
        "Reading.months.9": "Thg 10",
        "Reading.months.10": "Thg 11",
        "Reading.months.11": "Thg 12",
      },
    };

    return messages[runtimeState.locale][key] ?? fallback ?? key;
  },
}));

vi.mock("../../src/stores/reading-store", () => ({
  useReadingStore: Object.assign(
    (selector: (state: typeof readingState) => unknown) => selector(readingState),
    {
      getState: () => readingState,
    },
  ),
}));

vi.mock("../../src/features/reading/yearly-shuffle-view", () => ({
  YearlyShuffleView: () => {
    const React = require("react");
    return React.createElement("span", null, "카드를 섞는 중");
  },
}));

vi.mock("../../src/features/reading/yearly-select-content", () => ({
  YearlySelectContent: () => {
    const React = require("react");
    return React.createElement("span", null, "Yearly Select");
  },
}));

vi.mock("../../src/hooks/use-credits", () => ({
  useCredits: () => ({
    credits: { free: 1000, paid: 0 },
    guestId: "guest-test",
    isLoading: false,
    refreshCredits: vi.fn(),
  }),
}));

vi.mock("../../src/stores/yearly-reading-store", () => ({
  useYearlyReadingStore: Object.assign(
    (selector: (state: {
      readings: Record<string, unknown>;
      reset: () => void;
      initialize: () => Promise<void>;
      startYearlyReading: () => Promise<{ success: boolean }>;
      revealYearlyReading: () => Promise<void>;
    }) => unknown) =>
      selector({
        readings: {},
        reset: vi.fn(),
        initialize: vi.fn(async () => undefined),
        startYearlyReading: vi.fn(async () => ({ success: true })),
        revealYearlyReading: vi.fn(async () => undefined),
      }),
    {
      getState: () => ({ readings: {}, reset: vi.fn() }),
    },
  ),
}));

vi.mock("../../src/stores/auth-store", () => ({
  useAuthStore: (selector: (state: { user: null }) => unknown) => selector({ user: null }),
}));

vi.mock("../../src/services/credit-service", () => ({
  creditService: {
    useCredits: vi.fn(async () => true),
    getCredits: vi.fn(async () => ({ free_credits: 1000, paid_credits: 0 })),
  },
}));

vi.mock("../../src/services/ai-api", () => ({
  aiApi: {
    isConfigured: () => false,
    streamCounselingResult: vi.fn(),
  },
}));

vi.mock("../../src/services/history-service", () => ({
  historyService: {
    saveReading: vi.fn(),
  },
}));

vi.mock("../../src/lib/reading/identifier", () => ({
  resolveCreditIdentifier: vi.fn(async () => ({ guestId: "guest-test" })),
  resolveChatIdentifier: vi.fn(async () => ({ guest_id: "guest-test" })),
}));

const cards = tarotDataFull as Array<Record<string, unknown>>;
const yearlyFixtureCards = cards.slice(0, 12);

describe("reading flow smoke", () => {
  it("renders the theme screen with theme choices", async () => {
    const { ReadingThemeScreen } = await import("../../src/features/reading/theme-screen");

    runtimeState.locale = "en";
    const markup = renderToStaticMarkup(<ReadingThemeScreen />);

    expect(markup).toContain("Thematic Reading");
    expect(markup).toContain("Love / Relationship");
    expect(markup).toContain("Reveal Card");
  });

  it("renders the yearly select screen with shuffle flow", async () => {
    const { ReadingSelectScreen } = await import("../../src/features/reading/select-screen");

    runtimeState.locale = "ko";
    readingState.readingMode = "select";
    readingState.themeId = "general";
    readingState.spread = "yearly";
    readingState.question = "이번 해의 흐름은 어떨까요?";
    readingState.selectedCardIds = [];

    const markup = renderToStaticMarkup(<ReadingSelectScreen />);

    expect(markup).toContain("카드를 섞는 중");
    expect(markup).not.toContain("3-Card Spread");
  });

  it("renders the yearly result screen with localized card data", async () => {
    const { ReadingResultScreen } = await import("../../src/features/reading/result-screen");

    runtimeState.locale = "ko";
    readingState.readingMode = "result";
    readingState.themeId = "general";
    readingState.spread = "yearly";
    readingState.question = "이번 해의 흐름은 어떨까요?";
    readingState.selectedCardIds = yearlyFixtureCards.map((card) => card.image_url as string);
    readingState.chatMessages = [
      { id: "m-1", role: "assistant", content: "연간 운세 읽기 준비 완료냥." },
      { id: "m-2", role: "user", content: "이번 해의 흐름은 어떨까요?" },
    ];
    readingState.resultSummary = "올해의 흐름은 솔직한 소통과 함께 깊어지는 관계를 가리켜요.";

    const markup = renderToStaticMarkup(<ReadingResultScreen />);

    expect(markup).toContain("연간/월간 Tarot 해석");
    expect(markup).toContain("1월");
    expect(markup).toContain("12월");
    expect(markup).not.toContain("Upright");
    expect(markup).not.toContain("Back to Chat");
    expect(markup).not.toContain("Change Cards");
  });

  it("uses bundled card image sources instead of uri fallbacks", async () => {
    const { getCardImageSource, hasBundledCardImage } = await import("../../src/features/reading/card-assets");

    const source = getCardImageSource("/images/cards/cups_01.webp");

    expect(hasBundledCardImage("/images/cards/cups_01.webp")).toBe(true);
    expect(source).not.toEqual({ uri: "/images/cards/cups_01.webp" });
  });
});
