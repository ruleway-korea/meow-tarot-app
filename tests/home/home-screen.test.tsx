import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { getDailyHomeSpread } from "../../src/features/home/home-spread";

function flattenStyle(style: unknown) {
  if (!style) {
    return {};
  }

  if (!Array.isArray(style)) {
    return style as Record<string, unknown>;
  }

  return style.reduce<Record<string, unknown>>((acc, entry) => {
    if (Array.isArray(entry)) {
      Object.assign(acc, flattenStyle(entry));
    } else if (entry && typeof entry === "object") {
      Object.assign(acc, entry as Record<string, unknown>);
    }
    return acc;
  }, {});
}

function styleSummary(style: unknown) {
  const flat = flattenStyle(style);
  return Object.entries(flat)
    .filter(([, value]) => value !== undefined && typeof value !== "object")
    .map(([key, value]) => `${key}:${String(value)}`)
    .join("|");
}

const runtimeState = vi.hoisted(() => ({
  locale: "en" as "en" | "ko" | "vi",
  push: vi.fn(),
  pressableProps: [] as Array<Record<string, unknown>>,
}));

function createHost(tag: string, role?: string) {
  return function Host({ children, style, testID, accessibilityLabel, accessibilityRole, ...props }: any) {
    return React.createElement(
      tag,
      {
        ...props,
        ...(testID ? { "data-testid": testID } : {}),
        ...(accessibilityLabel ? { "aria-label": accessibilityLabel } : {}),
        ...(accessibilityRole ? { role: accessibilityRole } : role ? { role } : {}),
        "data-style": styleSummary(style),
      },
      children,
    );
  };
}

vi.mock("react-native", () => {
  const HostButton = createHost("button", "button");

  return {
    View: createHost("div"),
    ScrollView: function ScrollView({ children, contentContainerStyle, ...props }: any) {
      return React.createElement(
        "section",
        {
          ...props,
          "data-scroll-container": "true",
          "data-content-style": styleSummary(contentContainerStyle),
        },
        children,
      );
    },
    Text: createHost("span"),
    Image: createHost("img"),
    TextInput: createHost("input"),
    Pressable: function Pressable(props: any) {
      runtimeState.pressableProps.push(props);
      return HostButton(props);
    },
    Modal: createHost("dialog"),
    StyleSheet: {
      flatten: flattenStyle,
      create: <T extends Record<string, unknown>>(value: T) => value,
      absoluteFillObject: {
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
      },
    },
    Platform: { OS: "web" },
  };
});

vi.mock("react-native-safe-area-context", () => ({
  SafeAreaView: createHost("div"),
}));

vi.mock("expo-linear-gradient", () => ({
  LinearGradient: function LinearGradient({ children, colors, style, start, end }: any) {
    return React.createElement(
      "div",
      {
        "data-gradient-colors": Array.isArray(colors) ? colors.join(" -> ") : "",
        "data-gradient-start": start ? `${start.x},${start.y}` : "",
        "data-gradient-end": end ? `${end.x},${end.y}` : "",
        "data-style": styleSummary(style),
      },
      children,
    );
  },
}));

vi.mock("../../src/components/talisman-slider", () => ({
  TalismanSlider: () => null,
}));

vi.mock("expo-router", () => ({
  useRouter: () => ({
    push: runtimeState.push,
  }),
}));

vi.mock("../../src/lib/i18n/runtime", () => ({
  getCurrentLocale: () => runtimeState.locale,
  t: (key: string) => {
    const messages: Record<string, Record<string, string>> = {
      en: {
        "Index.title": "MEOW TAROT",
        "Index.intro_sophisticated": "With the mystical cat master Mio,",
        "Index.intro_empathetic": "AI Empathetic Tarot Reading",
        "Index.description":
          "Tell Mio about your worries.\nWe light your way with cards containing the wisdom of cats.",
        "Index.cta": "Consult Tarot Now",
        "Index.yearly_reading": "📅 Yearly Forecast",
        "Result.daily_title": "Daily Tarot",
        "Result.meo_wisdom": "Meo's Wisdom",
        "Index.daily_refill_event": "Daily Credits Free Refill!!",
        "Index.daily_refill": "Daily 300 Credits Free Refill!!",
        "Index.daily_refill_old": "300 Credits",
        "Index.daily_refill_new": "1000 Credits",
      },
      ko: {
        "Index.title": "MEOW TAROT",
        "Index.intro_sophisticated": "\uc2e0\ube44\ub85c\uc6b4 \uace0\uc591\uc774 \ub9c8\uc2a4\ud130 \ubbf8\uc624\uc640 \ud568\uaed8\ud558\ub294",
        "Index.intro_empathetic": "AI \uac10\uc131 \ud0c0\ub85c \uc0c1\ub2f4",
        "Index.description":
          "\ub2f9\uc2e0\uc758 \ub9c8\uc74c\uc744 \ubbf8\uc624\uc5d0\uac8c \ub4e4\ub824\uc8fc\uc138\uc694.\n\uace0\uc591\uc774\uc758 \uc9c0\ud61c\uac00 \ub2f4\uae34 \uce74\ub4dc\ub85c \uae38\uc744 \ube44\ucd9c\uc5d0\ub4dc\ub9b4\uac8c\uc694.",
        "Index.cta": "\uc9c0\uae08 \ubc14\ub85c \ud0c0\ub85c\uc810 \ubcf4\uae30",
        "Index.yearly_reading": "📅 \ub144\uac04 \uc6b4\uc138",
        "Result.daily_title": "\uc624\ub298\uc758 \ud0c0\ub85c",
        "Result.meo_wisdom": "\ubbf8\uc624\uc758 \uc9c0\ud61c",
        "Index.daily_refill_event": "\ub9e4\uc77c\ub9e4\uc77c \ud06c\ub808\ub529 \ubb34\ub8cc \uc7ac\ucda9\uc804!!",
        "Index.daily_refill": "\ub9e4\uc77c 300\ud06c\ub808\ub529 \ubb34\ub8cc \uc7ac\ucda9\uc804!!",
        "Index.daily_refill_old": "300\ud06c\ub808\ub529",
        "Index.daily_refill_new": "1000\ud06c\ub808\ub529",
      },
      vi: {
        "Index.title": "MEOW TAROT",
        "Index.intro_sophisticated": "C\u00f9ng v\u1edbi m\u00e8o ph\u00e9p thu\u1eadt Mio,",
        "Index.intro_empathetic": "T\u01b0 v\u1ea5n Tarot AI th\u1ea5u c\u1ea3m",
        "Index.description":
          "H\u00e3y k\u1ec3 cho Mio nghe nh\u1eefng lo l\u1eafng trong l\u00f2ng.\nCh\u00fang t\u00f4i soi s\u00e1ng con \u0111\u01b0\u1eddng c\u1ee7a b\u1ea1n b\u1eb1ng nh\u1eefng l\u00e1 b\u00e0i ch\u1ee9a \u0111\u1ef1ng tr\u00ed tu\u1ec7 c\u1ee7a lo\u00e0i m\u00e8o.",
        "Index.cta": "Xem b\u00f3i Tarot ngay",
        "Index.yearly_reading": "📅 V\u1eadn may n\u0103m m\u1edbi",
        "Result.daily_title": "Tarot H\u00e0ng Ng\u00e0y",
        "Result.meo_wisdom": "Tr\u00ed kh\u00f4n c\u1ee7a Meo",
        "Index.daily_refill_event": "N\u1ea1p l\u1ea1i t\u00edn d\u1ee5ng mi\u1ec5n ph\u00ed m\u1ed7i ng\u00e0y!!",
        "Index.daily_refill": "N\u1ea1p l\u1ea1i 300 t\u00edn d\u1ee5ng mi\u1ec5n ph\u00ed m\u1ed7i ng\u00e0y!!",
        "Index.daily_refill_old": "300 t\u00edn d\u1ee5ng",
        "Index.daily_refill_new": "1000 t\u00edn d\u1ee5ng",
      },
    };

    return messages[runtimeState.locale][key] ?? key;
  },
}));

import { HomeScreen } from "../../src/features/home/home-screen";

const dailySpreadCard = getDailyHomeSpread()[0];

describe("HomeScreen", () => {
  it("renders the hero label and primary action text", () => {
    runtimeState.locale = "en";
    runtimeState.pressableProps.length = 0;
    runtimeState.push.mockReset();

    const markup = renderToStaticMarkup(<HomeScreen />);

    expect(markup).toContain("Consult Tarot Now");
    expect(runtimeState.pressableProps.length).toBeGreaterThanOrEqual(2);
  });

  it("wires the primary and yearly actions to navigation targets", () => {
    runtimeState.locale = "en";
    runtimeState.pressableProps.length = 0;
    runtimeState.push.mockReset();

    renderToStaticMarkup(<HomeScreen />);

    expect(typeof runtimeState.pressableProps[0].onPress).toBe("function");
    expect(typeof runtimeState.pressableProps[1].onPress).toBe("function");

    (runtimeState.pressableProps[0].onPress as () => void)();
    expect(runtimeState.push).toHaveBeenCalledWith("/reading/chat");

    (runtimeState.pressableProps[1].onPress as () => void)();
    expect(runtimeState.push).toHaveBeenCalledWith("/reading/yearly");
  });

  it("renders locale-aware spread labels and card names", () => {
    runtimeState.locale = "en";
    const enMarkup = renderToStaticMarkup(<HomeScreen />);

    runtimeState.locale = "ko";
    const koMarkup = renderToStaticMarkup(<HomeScreen />);

    runtimeState.locale = "vi";
    const viMarkup = renderToStaticMarkup(<HomeScreen />);

    expect(enMarkup).toContain(dailySpreadCard.name_en);
    expect(koMarkup).toContain(dailySpreadCard.name_kr);
    expect(viMarkup).toContain(dailySpreadCard.name_vn);
    expect(enMarkup).not.toContain("Daily Tarot");
    expect(koMarkup).not.toContain("\uc624\ub298\uc758 \ud0c0\ub85c");
    expect(viMarkup).not.toContain("Tarot H\u00e0ng Ng\u00e0y");
  });
});
