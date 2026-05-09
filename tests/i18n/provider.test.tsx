import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockGetItem, mockSetItem, mockGetLocales, mockUseState, mockUseEffect, mockUseSyncExternalStore } =
  vi.hoisted(() => ({
    mockGetItem: vi.fn(),
    mockSetItem: vi.fn(),
    mockGetLocales: vi.fn(),
    mockUseState: vi.fn(),
    mockUseEffect: vi.fn(),
    mockUseSyncExternalStore: vi.fn(),
  }));

vi.mock("expo-localization", () => ({
  getLocales: mockGetLocales,
}));

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: mockGetItem,
    setItem: mockSetItem,
  },
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");

  return {
    ...actual,
    useState: mockUseState,
    useEffect: mockUseEffect,
    useSyncExternalStore: mockUseSyncExternalStore,
  };
});

describe("i18n provider", () => {
  beforeEach(() => {
    vi.resetModules();
    mockGetItem.mockReset();
    mockSetItem.mockReset();
    mockGetLocales.mockReset();
    mockUseState.mockReset();
    mockUseEffect.mockReset();
    mockUseSyncExternalStore.mockReset();

    mockGetLocales.mockReturnValue([{ languageCode: "en" }]);
    mockGetItem.mockResolvedValue(null);
    mockSetItem.mockResolvedValue(undefined);
    mockUseState.mockReturnValue([true, vi.fn()]);
    mockUseEffect.mockImplementation((effect: () => void | (() => void)) => {
      void effect();
    });
    mockUseSyncExternalStore.mockReturnValue("en");
  });

  it("exposes the public locale setter from the runtime through the provider value", async () => {
    const { I18nProvider } = await import("../../src/lib/i18n/provider");
    const { setLocale } = await import("../../src/lib/i18n/runtime");

    const element = I18nProvider({ children: "content" }) as any;

    expect(element.props.value.locale).toBe("en");
    expect(element.props.value.defaultLocale).toBe("en");
    expect(element.props.value.supportedLocales).toEqual(["ko", "en", "vi"]);
    expect(element.props.value.setLocale).toBe(setLocale);
  });

  it("swallows hydrate rejection and resolves with the current locale", async () => {
    mockGetItem.mockRejectedValueOnce(new Error("storage unavailable"));

    const { hydrateLocalePreferenceSafely } = await import("../../src/lib/i18n/provider");

    await expect(hydrateLocalePreferenceSafely()).resolves.toBe("en");
  });
});
